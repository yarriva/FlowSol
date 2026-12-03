// I2-6: use cases, failure modes, security and economics, on the configurable template (sandbox logic).
// Each test documents an observed behavior. See docs/product/SCENARIOS.md for the plain-language write-up.
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");
const E = (n) => ethers.parseEther(String(n));
const DAY = 86400;
const NAME = "sources/templates/v0.2-configurable/FlowSol.sol:FlowToken";
const CFG = { name: "Bakery", symbol: "BRD", totalSupply: E(8000), minPrice: E(1), commitment: "c", firstTokens: E(2000), firstPrice: E("1.5"), firstTitle: "Ovens", firstDescription: "d", maxCoinsPerPurchase: E(300) };
const deploy = async (cfg = CFG) => { const s = await ethers.getSigners(); const f = await (await ethers.getContractFactory(NAME)).deploy(s[0].address, cfg); return { f, s }; };

describe("Scenario library (I2-6)", function () {
  it("S1 last-moment capture: after 180 days of silence, a newcomer can buy their way to the top and take control", async function () {
    const { f, s } = await deploy();
    await f.connect(s[1]).buyCurrentOpenMilestoneTokens({ value: E(150) }); // loyal supporter: 100 tokens
    await time.increase(181 * DAY);
    await f.connect(s[9]).buyCurrentOpenMilestoneTokens({ value: E(300) }); // newcomer: 200 tokens, just now
    await f.connect(s[9]).triggerInactivityTakeover();
    expect(await f.owner()).to.equal(s[9].address);
  });

  it("S2 sock puppet: the creator can pass unsold tokens to a second wallet that then wins any takeover", async function () {
    const { f, s } = await deploy();
    const [owner, sam, , , , , , , puppet] = s;
    await f.connect(sam).buyCurrentOpenMilestoneTokens({ value: E(150) }); // Sam: 100 tokens
    await f.approveFinishMilestone(0); // the owner receives 1,900 unsold tokens
    await f.transfer(puppet.address, E(1900)); // to a wallet the owner controls
    await time.increase(181 * DAY);
    await f.connect(sam).triggerInactivityTakeover();
    expect(await f.owner()).to.equal(puppet.address); // control stays with the creator's side
    void owner;
  });

  it("S3 self-dealing: the creator can buy their own milestone, and the money comes straight back on close", async function () {
    const { f, s } = await deploy();
    const owner = s[0];
    const before = await ethers.provider.getBalance(owner.address);
    await f.connect(owner).buyCurrentOpenMilestoneTokens({ value: E(300) }); // looks like 200 tokens of demand
    await f.approveFinishMilestone(0);
    await f.withdrawReleasedFunds();
    const after = await ethers.provider.getBalance(owner.address);
    expect(before - after).to.be.lt(E("0.01")); // only gas was spent
  });

  it("S4 later milestones may be cheaper than earlier ones, down to the price floor", async function () {
    const { f, s } = await deploy();
    await f.connect(s[1]).buyCurrentOpenMilestoneTokens({ value: E(150) }); // 100 tokens at 1.5
    await f.approveFinishMilestone(0);
    await f.addMilestone(E(2000), E(1), "Cheaper", "same token, lower price"); // allowed: floor is 1
    await f.setMilestoneStatus(1, 0);
    await f.connect(s[2]).buyCurrentOpenMilestoneTokens({ value: E(150) });
    expect(await f.balanceOf(s[2].address)).to.equal(E(150)); // 150 tokens for the same 150 coins
  });

  it("S5 closing a milestone nobody bought: all its tokens go to the creator, and no money is released", async function () {
    const { f, s } = await deploy();
    await expect(f.approveFinishMilestone(0)).to.emit(f, "MilestoneClosed").withArgs(0, 0, E(2000));
    expect(await f.balanceOf(s[0].address)).to.equal(E(2000));
    expect(await f.getReleasedFunds()).to.equal(0n);
  });

  it("S6 rounding: over 200 odd-sized purchases, the contract keeps exactly the cost and refunds at most 1 wei each", async function () {
    const { f, s } = await deploy({ ...CFG, firstPrice: E("1.7"), maxCoinsPerPurchase: E(300) });
    let paid = 0n;
    for (let k = 0; k < 200; k++) { const v = E(1) + BigInt(k) * 1234567n; await f.connect(s[1 + (k % 9)]).buyCurrentOpenMilestoneTokens({ value: v }); paid += v; }
    const kept = await ethers.provider.getBalance(await f.getAddress());
    expect(paid - kept).to.be.lte(200n); // total dust refunded across 200 purchases
    expect(kept).to.equal(await f.getMilestoneFunds(0));
  });

  it("S7 cap economics: purchases needed to sell out, and gas per purchase", async function () {
    const rows = [];
    for (const [cap, price, tokens] of [[50, "2.72", 90000], [300, "1.5", 2000], [10, "1.5", 2000], [1000, "1", 2000]]) {
      const { f, s } = await deploy({ ...CFG, totalSupply: E(360000), firstTokens: E(tokens), firstPrice: E(price), maxCoinsPerPurchase: E(cap), minPrice: E(1) });
      const rc = await (await f.connect(s[1]).buyCurrentOpenMilestoneTokens({ value: E(Math.min(cap, 10)) })).wait();
      const perBuy = cap / Number(price);
      rows.push({ cap, price, tokens, purchasesToSellOut: Math.ceil(tokens / perBuy), gasPerPurchase: Number(rc.gasUsed) });
    }
    console.log("      cap economics:", JSON.stringify(rows));
    expect(rows[0].purchasesToSellOut).to.equal(4896);
  });
});
