// Proposal P-S1 (I2-6): the takeover ranks holders by committed tokens. Compare with S1 and S2 in scenarios.test.js.
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");
const E = (n) => ethers.parseEther(String(n));
const DAY = 86400;
const NAME = "sources/templates/v0.2-committed/FlowSol.sol:FlowToken";
const CFG = { name: "Bakery", symbol: "BRD", totalSupply: E(8000), minPrice: E(1), commitment: "c", firstTokens: E(2000), firstPrice: E("1.5"), firstTitle: "Ovens", firstDescription: "d", maxCoinsPerPurchase: E(300) };
const deploy = async (cfg = CFG) => { const s = await ethers.getSigners(); const f = await (await ethers.getContractFactory(NAME)).deploy(s[0].address, cfg); return { f, s }; };

describe("Proposal P-S1: takeover by committed tokens", function () {
  it("S2 closed: a creator's second wallet that only received transfers can't win the takeover", async function () {
    const { f, s } = await deploy();
    const [, sam, , , , , , , puppet] = s;
    await f.connect(sam).buyCurrentOpenMilestoneTokens({ value: E(150) });
    await f.approveFinishMilestone(0);
    await f.transfer(puppet.address, E(1900));
    expect(await f.committedBalance(puppet.address)).to.equal(0n);
    await time.increase(181 * DAY);
    await f.connect(sam).triggerInactivityTakeover();
    expect(await f.owner()).to.equal(sam.address);
  });

  it("S1 closed: purchases after the inactivity threshold carry no takeover weight", async function () {
    const { f, s } = await deploy();
    await f.connect(s[1]).buyCurrentOpenMilestoneTokens({ value: E(150) });
    await time.increase(181 * DAY);
    await f.connect(s[9]).buyCurrentOpenMilestoneTokens({ value: E(300) });
    expect(await f.balanceOf(s[9].address)).to.equal(E(200)); // the purchase itself still works
    expect(await f.committedBalance(s[9].address)).to.equal(0n);
    await f.connect(s[9]).triggerInactivityTakeover();
    expect(await f.owner()).to.equal(s[1].address);
  });

  it("residual: a large purchase just before the threshold still counts", async function () {
    const { f, s } = await deploy();
    await f.connect(s[1]).buyCurrentOpenMilestoneTokens({ value: E(150) });
    await time.increase(179 * DAY);
    await f.connect(s[9]).buyCurrentOpenMilestoneTokens({ value: E(300) });
    await time.increase(2 * DAY);
    await f.connect(s[1]).triggerInactivityTakeover();
    expect(await f.owner()).to.equal(s[9].address);
  });

  it("F3 intent kept: a supporter who sold their tokens loses weight, and the buyer gains none", async function () {
    const { f, s } = await deploy();
    await f.connect(s[1]).buyCurrentOpenMilestoneTokens({ value: E(300) }); // 200
    await f.connect(s[2]).buyCurrentOpenMilestoneTokens({ value: E(150) }); // 100
    await f.connect(s[1]).transfer(s[3].address, E(150));
    expect(await f.committedBalance(s[1].address)).to.equal(E(50));
    expect(await f.committedBalance(s[3].address)).to.equal(0n);
    await time.increase(181 * DAY);
    await f.connect(s[3]).triggerInactivityTakeover();
    expect(await f.owner()).to.equal(s[2].address);
  });

  it("no committed holder: the takeover is refused with the existing message", async function () {
    const { f, s } = await deploy();
    await f.approveFinishMilestone(0);
    await f.transfer(s[8].address, E(2000));
    await time.increase(181 * DAY);
    await expect(f.connect(s[8]).triggerInactivityTakeover()).to.be.revertedWith("No eligible investor found for ownership transfer");
  });

  it("randomized: the takeover goes to the holder with the largest committed balance", async function () {
    for (let seed = 1; seed <= 3; seed++) {
      const { f, s } = await deploy({ ...CFG, firstTokens: E(6000) });
      let x = seed * 7919; const rnd = (n) => { x = (x * 48271) % 2147483647; return x % n; };
      for (let k = 0; k < 30; k++) {
        const a = 1 + rnd(9);
        if (rnd(3) === 0 && (await f.balanceOf(s[a].address)) > 0n) await f.connect(s[a]).transfer(s[1 + rnd(9)].address, (await f.balanceOf(s[a].address)) / 2n);
        else await f.connect(s[a]).buyCurrentOpenMilestoneTokens({ value: E(1 + rnd(200)) });
      }
      let best = 0n;
      for (let a = 1; a <= 9; a++) { const c = await f.committedBalance(s[a].address); if (c > best) best = c; }
      await time.increase(181 * DAY);
      await f.connect(s[1]).triggerInactivityTakeover();
      expect(await f.committedBalance(await f.owner()), `seed ${seed}`).to.equal(best);
    }
  });

  it("gas: the extra storage write costs about 25k per purchase (191k vs 167k in the configurable variant)", async function () {
    const { f, s } = await deploy();
    const g1 = (await (await f.connect(s[1]).buyCurrentOpenMilestoneTokens({ value: E(10) })).wait()).gasUsed;
    const g2 = (await (await f.connect(s[1]).transfer(s[2].address, E(1))).wait()).gasUsed;
    console.log("      P-S1 gas: purchase", Number(g1), "transfer", Number(g2));
    expect(g1).to.be.lt(200000n); expect(g2).to.be.lt(120000n);
  });
});
