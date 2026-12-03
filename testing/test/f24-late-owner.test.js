// F24 (cycle 38): an owner action after the inactivity threshold triggers the takeover inside the same
// transaction. Before the fix the action then continued: the old owner closed the milestone, kept the unsold
// tokens, and its money became withdrawable only by the new owner. After the fix the takeover happens and
// the old owner's action is not performed.
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");
const E = (n) => ethers.parseEther(String(n));
const DAY = 86400;
const CFG = { name: "B", symbol: "B", totalSupply: E(8000), minPrice: E(1), commitment: "c", firstTokens: E(2000), firstPrice: E("1.5"), firstTitle: "O", firstDescription: "d", maxCoinsPerPurchase: E(300) };
const VARIANTS = {
  "v0.2": (o) => ethers.getContractFactory("sources/templates/v0.2/FlowSol.sol:FlowToken").then((f) => f.deploy(o)),
  "v0.2-proposal-delay": (o) => ethers.getContractFactory("sources/templates/v0.2-proposal-delay/FlowSol.sol:FlowToken").then((f) => f.deploy(o)),
  "v0.2-configurable": (o) => ethers.getContractFactory("sources/templates/v0.2-configurable/FlowSol.sol:FlowToken").then((f) => f.deploy(o, CFG)),
  "v0.2-committed": (o) => ethers.getContractFactory("sources/templates/v0.2-committed/FlowSol.sol:FlowToken").then((f) => f.deploy(o, CFG)),
};

describe("F24: an owner returning after the threshold", function () {
  for (const [name, deploy] of Object.entries(VARIANTS)) {
    it(`${name}: closing hands control over and does nothing else`, async function () {
      const [owner, sam] = await ethers.getSigners();
      const f = await deploy(owner.address);
      const price = (await f.getMilestone(0)).price;
      await f.connect(sam).buyCurrentOpenMilestoneTokens({ value: price * 10n });
      await time.increase(181 * DAY);
      await expect(f.approveFinishMilestone(0)).to.emit(f, "OwnershipTransferredToInvestor").withArgs(sam.address);
      expect(await f.owner()).to.equal(sam.address);
      expect((await f.getMilestone(0)).status).to.equal(0n); // still open: the old owner's close was not performed
      expect(await f.balanceOf(owner.address)).to.equal(0n); // no unsold tokens moved to the old owner
      expect(await f.getReleasedFunds()).to.equal(0n);
    });
    it(`${name}: adding a milestone after the threshold hands control over and adds nothing`, async function () {
      const [owner, sam] = await ethers.getSigners();
      const f = await deploy(owner.address);
      const price = (await f.getMilestone(0)).price;
      await f.connect(sam).buyCurrentOpenMilestoneTokens({ value: price * 10n });
      await time.increase(181 * DAY);
      await f.addMilestone(E(100), price, "t", "d");
      expect(await f.owner()).to.equal(sam.address);
      expect(await f.getMilestoneCount()).to.equal(1n);
    });
  }
});
