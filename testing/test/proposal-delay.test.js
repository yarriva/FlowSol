// G1 option B prototype (templates/v0.2-proposal-delay): released funds unlock after a 7-day delay.
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");
const E = (n) => ethers.parseEther(String(n));
const DAY = 86400;

describe("Proposal G1-B: release delay (prototype, not part of v0.2)", function () {
  it("blocks withdrawal for 7 days after a close, then pays out", async function () {
    const [owner, alice] = await ethers.getSigners();
    const F = await ethers.getContractFactory("sources/templates/v0.2-proposal-delay/FlowSol.sol:FlowToken");
    const flow = await F.deploy(owner.address);
    await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(27.2) });
    await flow.approveFinishMilestone(0);
    await expect(flow.withdrawReleasedFunds()).to.be.revertedWith("Release delay has not passed");
    await time.increase(7 * DAY - 10);
    await expect(flow.withdrawReleasedFunds()).to.be.revertedWith("Release delay has not passed");
    await time.increase(20);
    await expect(flow.withdrawReleasedFunds()).to.changeEtherBalance(owner, E(27.2));
  });
  it("a second close restarts the delay for all released funds", async function () {
    const [owner, alice] = await ethers.getSigners();
    const F = await ethers.getContractFactory("sources/templates/v0.2-proposal-delay/FlowSol.sol:FlowToken");
    const flow = await F.deploy(owner.address);
    await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(10) });
    await flow.approveFinishMilestone(0);
    await time.increase(6 * DAY);
    await flow.addMilestone(E(100), E(1), "M1", "d"); await flow.setMilestoneStatus(1, 0);
    await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(5) });
    await flow.approveFinishMilestone(1);
    await time.increase(2 * DAY);
    await expect(flow.withdrawReleasedFunds()).to.be.revertedWith("Release delay has not passed");
  });
});
