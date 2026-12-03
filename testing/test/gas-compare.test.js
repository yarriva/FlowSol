// I2-7 claims audit: one comparable gas table across versions, backing the page's claims on fees.
// Same buyer pattern for every version: first purchase by a new buyer, second purchase by the same buyer,
// a purchase with a rounding refund, a transfer to a new holder and a transfer to an existing holder.
const { expect } = require("chai");
const { ethers } = require("hardhat");
const E = (n) => ethers.parseEther(String(n));
const CFG = { name: "Flow", symbol: "FLW", totalSupply: E(360000), minPrice: E("0.85"), commitment: "c", firstTokens: E(90000), firstPrice: E("2.72"), firstTitle: "Contract Launch", firstDescription: "d", maxCoinsPerPurchase: E(50) };
const VERSIONS = {
  "0.1.68 (live)": (o) => ethers.getContractFactory("sources/deployed/FlowToken_0_1_68.sol:FlowToken").then((f) => f.deploy(o)),
  "0.2.0": (o) => ethers.getContractFactory("sources/templates/v0.2/FlowSol.sol:FlowToken").then((f) => f.deploy(o)),
  "0.2.0 configurable (sandbox)": (o) => ethers.getContractFactory("sources/templates/v0.2-configurable/FlowSol.sol:FlowToken").then((f) => f.deploy(o, CFG)),
  "P-S1 committed (proposal)": (o) => ethers.getContractFactory("sources/templates/v0.2-committed/FlowSol.sol:FlowToken").then((f) => f.deploy(o, CFG)),
};
const g = async (tx) => Number((await (await tx).wait()).gasUsed);

describe("Gas comparison across versions (claims audit)", function () {
  const rows = {};
  for (const [name, deploy] of Object.entries(VERSIONS)) {
    it(`measures ${name}`, async function () {
      const [owner, a, b, c] = await ethers.getSigners();
      const f = await deploy(owner.address);
      rows[name] = {
        firstBuyExact: await g(f.connect(a).buyCurrentOpenMilestoneTokens({ value: E("27.2") })),
        secondBuyExact: await g(f.connect(a).buyCurrentOpenMilestoneTokens({ value: E("27.2") })),
        buyWithRefund: await g(f.connect(b).buyCurrentOpenMilestoneTokens({ value: E("27.2") + 1n })),
        transferToNew: await g(f.connect(a).transfer(c.address, E(1))),
        transferToExisting: await g(f.connect(a).transfer(b.address, E(1))),
      };
    });
  }
  after(function () { console.log("      gas table:", JSON.stringify(rows)); });
  it("claims on the page hold: buying is cheaper in 0.2.0, a transfer to a new holder costs about twice", async function () {
    const live = rows["0.1.68 (live)"], next = rows["0.2.0"];
    expect(next.firstBuyExact).to.be.lt(live.firstBuyExact);
    expect(next.transferToNew / live.transferToNew).to.be.within(1.7, 2.4);
  });
});
