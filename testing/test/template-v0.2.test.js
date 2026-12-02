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
});
