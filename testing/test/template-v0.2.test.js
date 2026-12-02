// Tests for TEMPLATE v0.2.0 (templates/v0.2/FlowSol.sol). Testing only, local network only.
// Each "fix" test is the counterpart of a finding test in deployed-0.1.68.test.js.
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time, loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

const E = (n) => ethers.parseEther(String(n));
const DAY = 24 * 60 * 60;
const MS = { Active: 0, Inactive: 1, Completed: 2 };
const PS = { Active: 0, Inactive: 1, Completed: 2, Archived: 3 };

async function deployFixture() {
  const [owner, alice, bob] = await ethers.getSigners();
  const F = await ethers.getContractFactory("sources/templates/v0.2/FlowSol.sol:FlowToken");
  const flow = await F.deploy(owner.address);
  return { flow, owner, alice, bob };
}

describe("Template v0.2.0 (testing only)", function () {
  it("keeps the 0.1.68 baseline: supply, Milestone 0, exact-price purchase", async function () {
    const { flow, alice } = await loadFixture(deployFixture);
    expect(await flow.getVersion()).to.equal("0.2.0");
    expect(await flow.totalSupply()).to.equal(E(360000));
    await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
    expect(await flow.balanceOf(alice.address)).to.equal(E(10));
    expect(await ethers.provider.getBalance(await flow.getAddress())).to.equal(E("27.2"));
  });

  describe("F1 fix: funds are released per milestone and withdrawn by the owner", function () {
    it("holds an active milestone's funds, releases them on close, and pays them to the owner", async function () {
      const { flow, owner, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
      expect(await flow.getMilestoneFunds(0)).to.equal(E("27.2"));
      expect(await flow.getReleasedFunds()).to.equal(0n);
      await expect(flow.withdrawReleasedFunds()).to.be.revertedWith("No released funds");

      await expect(flow.approveFinishMilestone(0)).to.emit(flow, "FundsReleased").withArgs(0, E("27.2"));
      expect(await flow.getReleasedFunds()).to.equal(E("27.2"));
      await expect(flow.withdrawReleasedFunds()).to.changeEtherBalances([owner, flow], [E("27.2"), -E("27.2")]);
      expect(await flow.getReleasedFunds()).to.equal(0n);
    });

    it("keeps the next milestone's funds locked until that milestone is closed", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
      await flow.approveFinishMilestone(0);
      await flow.addMilestone(E(1000), E(1), "M1", "d");
      await flow.setMilestoneStatus(1, MS.Active);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(5) });
      expect(await flow.getReleasedFunds()).to.equal(E("27.2"));
      await flow.withdrawReleasedFunds();
      expect(await ethers.provider.getBalance(await flow.getAddress())).to.equal(E(5));
    });

    it("lets only the owner withdraw", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
      await flow.approveFinishMilestone(0);
      await expect(flow.connect(alice).withdrawReleasedFunds()).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
    });
  });

  describe("F12 fix: the project can be completed", function () {
    it("requires the active milestone to be closed, then sets Completed and blocks reactivation", async function () {
      const { flow } = await loadFixture(deployFixture);
      await expect(flow.setProjectStatus(PS.Completed)).to.be.revertedWith("Close the active milestone first");
      await flow.approveFinishMilestone(0);
      await expect(flow.setProjectStatus(PS.Completed)).to.emit(flow, "ProjectStatusUpdated").withArgs(PS.Completed);
      expect(await flow.getProjectStatus()).to.match(/^Completed/);
      await expect(flow.addMilestone(E(1), E(1), "x", "y")).to.be.revertedWith("Project is not active");
      await expect(flow.updateMilestoneStatus(0, MS.Active)).to.be.reverted;
      await expect(flow.setProjectStatus(PS.Archived)).not.to.be.reverted;
      await expect(flow.setProjectStatus(PS.Completed)).to.be.revertedWith("Project is archived");
    });

    it("refuses other target statuses and non-owners", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await flow.approveFinishMilestone(0);
      await expect(flow.setProjectStatus(PS.Active)).to.be.revertedWith("Only Completed or Archived can be set");
      await expect(flow.connect(alice).setProjectStatus(PS.Completed)).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
    });

    it("still lets the owner withdraw released funds after completion", async function () {
      const { flow, owner, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(10) });
      await flow.approveFinishMilestone(0);
      await flow.setProjectStatus(PS.Completed);
      await expect(flow.withdrawReleasedFunds()).to.changeEtherBalance(owner, await flow.getMilestoneFunds(0));
    });
  });

  describe("F19 fix: milestones can't exceed the remaining supply", function () {
    it("accepts allocations up to the unallocated supply and rejects more", async function () {
      const { flow } = await loadFixture(deployFixture);
      expect(await flow.getUnallocatedTokens()).to.equal(E(270000));
      await expect(flow.addMilestone(E(270001), E(1), "x", "y")).to.be.revertedWith("Allocation exceeds remaining supply");
      await flow.addMilestone(E(270000), E(1), "all", "rest");
      expect(await flow.getUnallocatedTokens()).to.equal(0n);
      await expect(flow.addMilestone(E(1), E(1), "x", "y")).to.be.revertedWith("Allocation exceeds remaining supply");
    });
  });

  describe("F13 fix: owner status counts down to 180 days and never reverts", function () {
    it("reports 80 days left at day 100 and 0 after the threshold", async function () {
      const { flow } = await loadFixture(deployFixture);
      await time.increase(100 * DAY);
      const secs = BigInt((await flow.getOwnerStatus()).match(/(\d+) seconds/)[1]);
      expect(secs).to.be.closeTo(BigInt(80 * DAY), 60n);
      await time.increase(400 * DAY);
      expect(await flow.getOwnerStatus()).to.match(/ 0 seconds/);
    });
  });

  describe("Investor fixes (Stage 6)", function () {
    it("F2 fix: anyone can trigger the takeover after 180 days of owner inactivity, not before", async function () {
      const { flow, owner, alice, bob } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
      await expect(flow.connect(bob).triggerInactivityTakeover()).to.be.revertedWith("Owner is not inactive");
      await time.increase(181 * DAY);
      await expect(flow.connect(bob).triggerInactivityTakeover()).to.emit(flow, "OwnershipTransferredToInvestor").withArgs(alice.address);
      expect(await flow.owner()).to.equal(alice.address);
      expect(await flow.getProjectStatus()).to.match(/^Pause/);
      // The new owner gets a fresh clock and can reactivate the project.
      await expect(flow.connect(bob).triggerInactivityTakeover()).to.be.revertedWith("Owner is not inactive");
      await flow.connect(alice).updateOwnerLastActivity();
      expect(await flow.getProjectStatus()).to.match(/^Active/);
      void owner;
    });

    it("F3 fix: the takeover follows token transfers and never picks the owner", async function () {
      const { flow, owner, alice, bob, } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
      await flow.connect(alice).transfer(bob.address, E(10)); // alice 0, bob 10
      await flow.approveFinishMilestone(0); // owner receives ~89,990 unsold FLW
      await time.increase(181 * DAY);
      await flow.connect(alice).triggerInactivityTakeover();
      expect(await flow.owner()).to.equal(bob.address);
      expect(await flow.balanceOf(owner.address)).to.be.gt(await flow.balanceOf(bob.address));
    });

    it("F16 fix: no purchases while the project is not Active", async function () {
      const { flow, alice, bob } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
      await time.increase(181 * DAY);
      await flow.connect(bob).triggerInactivityTakeover();
      await expect(flow.connect(bob).buyCurrentOpenMilestoneTokens({ value: E("2.72") })).to.be.revertedWith("Project is not active");
    });

    it("F5 fix: a contract wallet with a non-trivial receive() gets its rounding refund", async function () {
      const { flow } = await loadFixture(deployFixture);
      const Buyer = await ethers.getContractFactory("GasHungryBuyer");
      const buyer = await Buyer.deploy();
      await expect(buyer.buy(await flow.getAddress(), { value: E("27.2") + 1n })).not.to.be.reverted;
      expect(await buyer.received()).to.equal(2n); // 1 wei refunded, +1 bookkeeping in the helper
    });

    it("F18 fix: only one milestone can be Active at a time", async function () {
      const { flow } = await loadFixture(deployFixture);
      await flow.addMilestone(E(1000), E(1), "M1", "d");
      await expect(flow.setMilestoneStatus(1, MS.Active)).to.be.revertedWith("Another milestone is active");
      await expect(flow.updateMilestoneStatus(1, MS.Active)).to.be.revertedWith("Another milestone is active");
      await flow.setMilestoneStatus(0, MS.Inactive);
      await expect(flow.setMilestoneStatus(1, MS.Active)).not.to.be.reverted;
    });
  });

  describe("Quality and security (Stage 7)", function () {
    it("F15 fix: renounceOwnership is disabled", async function () {
      const { flow, owner } = await loadFixture(deployFixture);
      await expect(flow.renounceOwnership()).to.be.revertedWith("Renouncing ownership is disabled");
      expect(await flow.owner()).to.equal(owner.address);
    });

    it("F14 fix: closing and status changes emit events with the real sales figure", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
      await expect(flow.approveFinishMilestone(0)).to.emit(flow, "MilestoneClosed").withArgs(0, E(10), E(90000 - 10));
      await flow.addMilestone(E(1000), E(1), "M1", "d");
      await expect(flow.setMilestoneStatus(1, MS.Active)).to.emit(flow, "MilestoneStatusChanged").withArgs(1, MS.Active);
    });

    it("measures the gas cost of the ranking hook on token transfers", async function () {
      if (require("hardhat").__SOLIDITY_COVERAGE_RUNNING) this.skip(); // instrumented gas differs
      const [owner, alice, bob] = await ethers.getSigners();
      const Old = await ethers.getContractFactory("sources/deployed/FlowToken_0_1_68.sol:FlowToken");
      const New = await ethers.getContractFactory("sources/templates/v0.2/FlowSol.sol:FlowToken");
      const out = {};
      for (const [name, F] of [["0.1.68", Old], ["0.2.0", New]]) {
        const c = await F.deploy(owner.address);
        const buy = await (await c.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") })).wait();
        const xfer = await (await c.connect(alice).transfer(bob.address, E(5))).wait();
        const again = await (await c.connect(alice).transfer(bob.address, E(1))).wait();
        out[name] = { buy: Number(buy.gasUsed), transfer: Number(xfer.gasUsed), transferBetweenHolders: Number(again.gasUsed) };
      }
      console.log("      gas:", JSON.stringify(out));
      // Budget (T2): a transfer to a new holder stays under 120k gas, and between listed holders under 60k.
      expect(out["0.2.0"].transfer).to.be.lt(120000);
      expect(out["0.2.0"].transferBetweenHolders).to.be.lt(60000);
    });
    it("T2: the incremental ranking still hands over to the largest current holder (randomized)", async function () {
      const signers = await ethers.getSigners();
      const owner = signers[0];
      const people = signers.slice(1, 15); // 14 holders, more than the 10 ranking slots
      for (let seed = 1; seed <= 5; seed++) {
        let x = seed * 7919;
        const rnd = (n) => { x = (x * 1103515245 + 12345) % 2147483648; return x % n; };
        const F = await ethers.getContractFactory("sources/templates/v0.2/FlowSol.sol:FlowToken");
        const flow = await F.deploy(owner.address);
        for (const p of people) await flow.connect(p).buyCurrentOpenMilestoneTokens({ value: E(String(2.72 * (1 + rnd(15)))) });
        for (let k = 0; k < 25; k++) {
          const from = people[rnd(people.length)], to = people[rnd(people.length)];
          const bal = await flow.balanceOf(from.address);
          if (bal > 0n && from !== to) await flow.connect(from).transfer(to.address, (bal * BigInt(1 + rnd(100))) / 100n);
        }
        let best = null, bestBal = -1n;
        for (const p of people) { const b = await flow.balanceOf(p.address); if (b > bestBal) { bestBal = b; best = p.address; } }
        await time.increase(181 * DAY);
        await flow.connect(people[0]).triggerInactivityTakeover();
        expect(await flow.balanceOf(await flow.owner()), `seed ${seed}`).to.equal(bestBal);
        void best;
      }
    });
  });

  describe("Docs check: guide-deploy.html steps, in order", function () {
    it("buy 3, close 0, withdraw, add milestone 1 (1,000 tokens at 1), activate it", async function () {
      const { flow, owner } = await loadFixture(deployFixture);
      await flow.buyCurrentOpenMilestoneTokens({ value: E(3) });
      expect(await flow.balanceOf(owner.address)).to.be.gt(0n);
      await flow.approveFinishMilestone(0);
      await expect(flow.withdrawReleasedFunds()).to.changeEtherBalance(owner, await flow.getMilestoneFunds(0));
      await flow.addMilestone(1000000000000000000000n, 1000000000000000000n, "Milestone 1", "Practice");
      await flow.setMilestoneStatus(1, 0);
      expect(await flow.getActiveMilestone()).to.equal(1n);
    });
  });

  describe("Revert paths and getters (Stage 10 coverage)", function () {
    it("purchase guards: zero value, over the cap, no open milestone, too small, sold out", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await expect(flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: 0 })).to.be.revertedWith("Error: You must send ETH to buy tokens.");
      await expect(flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(51) })).to.be.revertedWith("Transaction exceeds maximum ETH limit");
      await expect(flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: 1000n })).to.be.reverted; // below the 0.1-token minimum
      await flow.approveFinishMilestone(0);
      await expect(flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(3) })).to.be.revertedWith("Error: No active milestone for purchase.");
      await flow.addMilestone(E(1), E(1), "tiny", "one token");
      await flow.setMilestoneStatus(1, MS.Active);
      await expect(flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(2) })).to.be.revertedWith("Error: Not enough tokens available.");
    });

    it("owner-only and status guards on milestones", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await expect(flow.connect(alice).addMilestone(E(1), E(1), "x", "y")).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
      await expect(flow.addMilestone(E(1), E("0.5"), "x", "y")).to.be.revertedWith("Price per token must be at least the minimum defined");
      await flow.addMilestone(E(10), E(1), "M1", "d");
      await expect(flow.approveFinishMilestone(1)).to.be.revertedWith("Can only close the currently active milestone");
      await expect(flow.setMilestoneStatus(9, MS.Active)).to.be.revertedWith("Invalid milestone index");
      await expect(flow.updateMilestoneStatus(9, MS.Active)).to.be.revertedWith("Invalid milestone index");
      await expect(flow.setMilestoneStatus(1, MS.Completed)).to.be.revertedWith("Invalid status");
      await flow.approveFinishMilestone(0);
      await expect(flow.setMilestoneStatus(0, MS.Active)).to.be.revertedWith("Cannot change status of a completed milestone");
      await expect(flow.updateMilestoneStatus(1, MS.Completed)).to.be.revertedWith("Cannot manually set milestone to Completed");
      await expect(flow.getMilestone(9)).to.be.revertedWith("Milestone does not exist");
      await expect(flow.connect(alice).withdrawReleasedFunds()).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
      await expect(flow.connect(alice).renounceOwnership()).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
    });

    it("takeover edge cases: no eligible holder, and a closed project", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await time.increase(181 * DAY);
      await expect(flow.connect(alice).triggerInactivityTakeover()).to.be.revertedWith("No eligible investor found for ownership transfer");
      const f2 = (await loadFixture(deployFixture)).flow;
      await f2.approveFinishMilestone(0);
      await f2.setProjectStatus(PS.Completed);
      await time.increase(181 * DAY);
      await expect(f2.connect(alice).triggerInactivityTakeover()).to.be.revertedWith("Project is closed");
    });

    it("status texts and getters", async function () {
      const { flow } = await loadFixture(deployFixture);
      expect(await flow.getMilestoneCount()).to.equal(1n);
      expect((await flow.getMilestone(0)).title).to.equal("Contract Launch");
      expect(await flow.getInitialSupply()).to.equal(E(360000));
      expect(await flow.getInactivityThreshold()).to.equal(BigInt(180 * DAY));
      expect(await flow.getLastOwnerActivityTimestamp()).to.be.gt(0n);
      expect(await flow.tokenURI()).to.match(/^https:/);
      expect(await flow.getProjectCommitment()).to.be.a("string");
      expect(await flow.getFirstMilestone()).to.be.a("string");
      await flow.approveFinishMilestone(0);
      await flow.setProjectStatus(PS.Archived);
      expect(await flow.getProjectStatus()).to.match(/^Archived/);
      await flow.updateOwnerLastActivity(); // no-op on a closed project, must not revert
    });
  });
});
