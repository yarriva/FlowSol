// Behavior tests for the DEPLOYED FlowToken 0.1.68 (contracts/flow_flattened.sol, unchanged).
// Each finding test asserts the CURRENT behavior. A passing test confirms the finding (see
// docs/project/FINDINGS.md). These tests run on the local Hardhat network only.
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time, loadFixture } = require("@nomicfoundation/hardhat-network-helpers");
const fs = require("fs");
const path = require("path");

const E = (n) => ethers.parseEther(String(n));
const PRICE0 = E("2.72");
const DAY = 24 * 60 * 60;
const Status = { Active: 0, Inactive: 1, Completed: 2 };

async function deployFixture() {
  const [owner, alice, bob, carol] = await ethers.getSigners();
  const Flow = await ethers.getContractFactory("sources/deployed/FlowToken_0_1_68.sol:FlowToken");
  const flow = await Flow.deploy(owner.address);
  return { flow, owner, alice, bob, carol };
}

describe("FlowToken 0.1.68 (deployed version)", function () {
  describe("Build provenance", function () {
    it("compiles to the live runtime bytecode, except the metadata hash", async function () {
      if (require("hardhat").__SOLIDITY_COVERAGE_RUNNING) this.skip(); // instrumented bytecode differs
      const artifact = require("../artifacts/sources/deployed/FlowToken_0_1_68.sol/FlowToken.json");
      const compiled = artifact.deployedBytecode.replace(/^0x/, "").toLowerCase();
      const live = fs.readFileSync(path.join(__dirname, "..", "fixtures", "runtime-pinned-0.1.68.hex"), "utf8").trim().replace(/^0x/, "").toLowerCase();
      const strip = (h) => h.slice(0, h.length - 4 - parseInt(h.slice(-4), 16) * 2);
      expect(compiled.length).to.equal(live.length);
      expect(strip(compiled)).to.equal(strip(live));
    });
  });

  describe("Baseline behavior", function () {
    it("mints the fixed supply to the contract and opens Milestone 0", async function () {
      const { flow } = await loadFixture(deployFixture);
      expect(await flow.totalSupply()).to.equal(E(360000));
      expect(await flow.balanceOf(await flow.getAddress())).to.equal(E(360000));
      const m = await flow.getMilestone(0);
      expect(m.tokensAllocated).to.equal(E(90000));
      expect(m.price).to.equal(PRICE0);
      expect(m.title).to.equal("Contract Launch");
      expect(m.status).to.equal(Status.Active);
      expect(await flow.getVersion()).to.equal("0.1.68");
    });

    it("sells at the milestone price and refunds overpayment", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      const before = await ethers.provider.getBalance(alice.address);
      const tx = await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") + 1n });
      const rc = await tx.wait();
      const gas = rc.gasUsed * rc.gasPrice;
      expect(await flow.balanceOf(alice.address)).to.equal(E(10));
      expect(await ethers.provider.getBalance(await flow.getAddress())).to.equal(E("27.2"));
      expect(before - (await ethers.provider.getBalance(alice.address)) - gas).to.equal(E("27.2"));
    });

    it("lets the owner close a milestone, add the next and activate it", async function () {
      const { flow, owner, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("27.2") });
      await flow.approveFinishMilestone(0);
      expect(await flow.balanceOf(owner.address)).to.equal(E(90000 - 10));
      await flow.addMilestone(E(30000), E("3.264"), "Next", "Second milestone");
      await flow.setMilestoneStatus(1, Status.Active);
      expect(await flow.getActiveMilestone()).to.equal(1n);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("3.264") });
      expect(await flow.balanceOf(alice.address)).to.equal(E(11));
    });
  });

  describe("Findings (a passing test confirms the finding)", function () {
    it("F1: purchase proceeds can't leave the contract except as refunds", async function () {
      const { flow, owner, alice } = await loadFixture(deployFixture);
      const names = flow.interface.fragments.filter((f) => f.type === "function").map((f) => f.name);
      expect(names.filter((n) => /withdraw|release|claim|collect|payout/i.test(n))).to.deep.equal([]);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(50) });
      const held = await ethers.provider.getBalance(await flow.getAddress());
      expect(held).to.be.gt(0n);
      // Every owner action leaves the raised funds in the contract.
      await flow.approveFinishMilestone(0);
      await flow.addMilestone(E(1000), E(1), "M1", "d");
      await flow.setMilestoneStatus(1, Status.Active);
      await flow.updateOwnerLastActivity();
      await flow.transferOwnership(alice.address);
      expect(await ethers.provider.getBalance(await flow.getAddress())).to.equal(held);
      void owner;
    });

    it("F2: investors can't trigger the 180-day inactivity takeover; only the owner's own call does", async function () {
      const { flow, owner, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(27.2) });
      await time.increase(181 * DAY);
      for (const call of [
        () => flow.connect(alice).addMilestone(E(1), E(1), "x", "y"),
        () => flow.connect(alice).approveFinishMilestone(0),
      ]) {
        await expect(call()).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
      }
      expect(await flow.owner()).to.equal(owner.address);
      await expect(flow.connect(owner).addMilestone(E(1), E(1), "x", "y")).to.emit(flow, "OwnershipTransferredToInvestor").withArgs(alice.address);
      expect(await flow.owner()).to.equal(alice.address);
    });

    it("F3: the takeover target is chosen from a list that ignores transfers", async function () {
      const { flow, owner, alice, bob } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(27.2) });
      await flow.connect(alice).transfer(bob.address, E(10)); // alice now holds 0, bob holds 10
      await time.increase(181 * DAY);
      await flow.connect(owner).addMilestone(E(1), E(1), "x", "y");
      expect(await flow.balanceOf(alice.address)).to.equal(0n);
      expect(await flow.owner()).to.equal(alice.address);
    });

    it("F4: closing marks the full allocation as purchased, even if unsold", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(27.2) });
      await flow.approveFinishMilestone(0);
      const m = await flow.getMilestone(0);
      expect(m.tokensPurchased).to.equal(m.tokensAllocated);
      expect(m.status).to.equal(Status.Completed);
    });

    it("F5: a purchase with overpayment from a contract wallet with a non-trivial receive() reverts", async function () {
      const { flow } = await loadFixture(deployFixture);
      const Buyer = await ethers.getContractFactory("GasHungryBuyer");
      const buyer = await Buyer.deploy();
      await expect(buyer.buy(await flow.getAddress(), { value: E("27.2") + 1n })).to.be.reverted;
      await expect(buyer.buy(await flow.getAddress(), { value: E("27.2") })).not.to.be.reverted; // exact payment works
    });

    it("F6: ReentrancyGuard is inherited but nonReentrant is never used", async function () {
      const src = fs.readFileSync(path.join(__dirname, "..", "..", "contracts", "flow.sol"), "utf8");
      expect(src).to.match(/contract FlowToken is ERC20, Ownable, ReentrancyGuard/);
      expect(src).not.to.match(/nonReentrant/);
    });

    it("F12: no function can set the project to Completed or Archived", async function () {
      const { flow } = await loadFixture(deployFixture);
      const names = flow.interface.fragments.filter((f) => f.type === "function").map((f) => f.name);
      expect(names).not.to.include("setProjectStatus");
      expect(await flow.getProjectStatus()).to.match(/^Active/);
    });

    it("F13: getOwnerStatus counts down 270 days and reverts after 270 days", async function () {
      const { flow } = await loadFixture(deployFixture);
      await time.increase(100 * DAY);
      const s = await flow.getOwnerStatus();
      const secs = BigInt(s.match(/(\d+) seconds/)[1]);
      expect(secs).to.be.closeTo(BigInt(170 * DAY), 60n); // 90 + 180 - 100 days, not 180 - 100
      await time.increase(171 * DAY);
      await expect(flow.getOwnerStatus()).to.be.revertedWithPanic(0x11);
    });

    it("F14: closing a milestone emits no MilestoneUpdated event", async function () {
      const { flow } = await loadFixture(deployFixture);
      await expect(flow.approveFinishMilestone(0)).not.to.emit(flow, "MilestoneUpdated");
    });

    it("F15: after renounceOwnership no milestone can be added or closed", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await flow.renounceOwnership();
      await expect(flow.approveFinishMilestone(0)).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
      await expect(flow.connect(alice).approveFinishMilestone(0)).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
    });

    it("F16: purchases continue while the project is Inactive", async function () {
      const { flow, owner, alice, bob } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(27.2) });
      await time.increase(181 * DAY);
      await flow.connect(owner).addMilestone(E(1), E(1), "x", "y"); // marks the project Inactive
      expect(await flow.getProjectStatus()).to.match(/^Pause/);
      await expect(flow.connect(bob).buyCurrentOpenMilestoneTokens({ value: E(2.72) })).not.to.be.reverted;
      expect(await flow.balanceOf(bob.address)).to.equal(E(1));
    });

    it("F17: the 50-coin cap per transaction limits a buy to ~18 FLW at Milestone 0's price", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(50) });
      const got = await flow.balanceOf(alice.address);
      expect(got).to.be.lt(E(19));
      expect(got).to.be.gt(E(18));
      await expect(flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("50.000000000000000001") })).to.be.revertedWith(
        "Transaction exceeds maximum ETH limit"
      );
    });

    it("F21: any payment is converted into tokens; only sub-unit rounding is refunded", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      // Paying 10% more than the price of 10 FLW buys 11 FLW, not 10 FLW plus a refund.
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E("29.92") });
      expect(await flow.balanceOf(alice.address)).to.equal(E(11));
      expect(await ethers.provider.getBalance(await flow.getAddress())).to.equal(E("29.92"));
    });

    it("F18: several milestones can be Active at once; purchases go to the earliest", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      await flow.addMilestone(E(1000), E(1), "M1", "d");
      await flow.setMilestoneStatus(1, Status.Active);
      expect((await flow.getMilestone(0)).status).to.equal(Status.Active);
      expect((await flow.getMilestone(1)).status).to.equal(Status.Active);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(10) });
      expect((await flow.getMilestone(0)).tokensPurchased).to.be.gt(0n);
      expect((await flow.getMilestone(1)).tokensPurchased).to.equal(0n);
    });
  });

  describe("Remaining public functions", function () {
    it("updateMilestoneStatus toggles Active/Inactive, refuses Completed, and works even while the project is Inactive", async function () {
      const { flow, owner, alice } = await loadFixture(deployFixture);
      await flow.addMilestone(E(1000), E(1), "M1", "d");
      await flow.updateMilestoneStatus(1, Status.Active);
      expect((await flow.getMilestone(1)).status).to.equal(Status.Active);
      await flow.updateMilestoneStatus(1, Status.Inactive);
      await expect(flow.updateMilestoneStatus(1, Status.Completed)).to.be.revertedWith("Cannot manually set milestone to Completed");
      await flow.approveFinishMilestone(0);
      await expect(flow.updateMilestoneStatus(0, Status.Active)).to.be.revertedWith("Cannot change status of a completed milestone");
      await expect(flow.connect(alice).updateMilestoneStatus(1, Status.Active)).to.be.revertedWithCustomError(flow, "OwnableUnauthorizedAccount");
      // Make the project Inactive (owner call after 181 days, with a top holder present).
      await flow.updateMilestoneStatus(1, Status.Active);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(1) });
      await time.increase(181 * DAY);
      await flow.connect(owner).addMilestone(E(1), E(1), "x", "y");
      expect(await flow.getProjectStatus()).to.match(/^Pause/);
      const newOwner = await ethers.getSigner(await flow.owner());
      await expect(flow.connect(newOwner).setMilestoneStatus(1, Status.Inactive)).to.be.revertedWith("Project is not active");
      await expect(flow.connect(newOwner).updateMilestoneStatus(1, Status.Inactive)).not.to.be.reverted;
    });

    it("updateOwnerLastActivity refreshes the timestamp and reactivates an Inactive project", async function () {
      const { flow, owner, alice } = await loadFixture(deployFixture);
      await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(27.2) });
      await time.increase(181 * DAY);
      await flow.connect(owner).addMilestone(E(1), E(1), "x", "y");
      expect(await flow.getProjectStatus()).to.match(/^Pause/);
      await expect(flow.connect(alice).updateOwnerLastActivity()).to.emit(flow, "ProjectStatusUpdated").withArgs(0);
      expect(await flow.getProjectStatus()).to.match(/^Active/);
      expect(await flow.getLastOwnerActivityTimestamp()).to.equal(BigInt(await time.latest()));
    });

    it("constant getters return the configured values", async function () {
      const { flow } = await loadFixture(deployFixture);
      expect(await flow.name()).to.equal("FlowSol");
      expect(await flow.symbol()).to.equal("FLW");
      expect(await flow.decimals()).to.equal(18n);
      expect(await flow.getInitialSupply()).to.equal(E(360000));
      expect(await flow.getInactivityThreshold()).to.equal(BigInt(180 * DAY));
      expect(await flow.tokenURI()).to.equal("https://yarriva.com/Projects/FlowSol/Images/coin.svg");
      expect(await flow.getProjectCommitment()).to.match(/^Flow\.Sol is committed to full transparency/);
      expect(await flow.getFirstMilestone()).to.be.a("string").and.not.equal("");
      expect(await flow.getMilestoneCount()).to.equal(1n);
    });

    it("addMilestone enforces the price floor but not the remaining supply", async function () {
      const { flow } = await loadFixture(deployFixture);
      await expect(flow.addMilestone(E(1), E("0.84"), "x", "y")).to.be.revertedWith("Price per token must be at least the minimum defined");
      // 1,000,000 FLW exceeds the 270,000 not yet allocated, and the call is still accepted.
      await expect(flow.addMilestone(E(1000000), E(1), "Too big", "exceeds supply")).not.to.be.reverted;
      expect((await flow.getMilestone(1)).tokensAllocated).to.equal(E(1000000));
    });

    it("transferOwnership does not refresh the activity timestamp", async function () {
      const { flow, alice } = await loadFixture(deployFixture);
      const t0 = await flow.getLastOwnerActivityTimestamp();
      await time.increase(10 * DAY);
      await flow.transferOwnership(alice.address);
      expect(await flow.getLastOwnerActivityTimestamp()).to.equal(t0);
    });
  });
});
