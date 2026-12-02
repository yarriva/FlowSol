// I2-2: configurable variant (templates/v0.2-configurable). With the v0.2 defaults it must behave like v0.2.
const { expect } = require("chai");
const hre = require("hardhat");
const { ethers } = hre;
const { runLifecycle } = require("../scripts/lib/lifecycle");
const E = (n) => ethers.parseEther(String(n));
const NAME = "sources/templates/v0.2-configurable/FlowSol.sol:FlowToken";
const DEFAULTS = {
  name: "FlowSol", symbol: "FLW", totalSupply: E(360000), minPrice: E("0.85"),
  commitment: "Flow.Sol is committed to full transparency.", firstTokens: E(90000), firstPrice: E("2.72"),
  firstTitle: "Contract Launch", firstDescription: "Establishing the foundational process.", maxCoinsPerPurchase: E(50),
};
const deploy = async (owner, cfg = DEFAULTS) => (await ethers.getContractFactory(NAME)).deploy(owner.address, cfg);

describe("Configurable template (I2-2)", function () {
  it("with the v0.2 defaults, runs the full lifecycle with all invariants holding", async function () {
    if (hre.__SOLIDITY_COVERAGE_RUNNING) this.skip();
    const r = await runLifecycle(hre, { seed: 7, supporters: 12, deploy: (o) => deploy(o) });
    expect(r.allInvariantsHeld).to.equal(true);
    expect(r.finalStatus).to.equal("Completed");
  });

  it("applies custom settings: name, supply, first milestone, cap, minimum price", async function () {
    const [owner, alice] = await ethers.getSigners();
    const flow = await deploy(owner, { ...DEFAULTS, name: "Bakery", symbol: "BRD", totalSupply: E(8000), minPrice: E(1), firstTokens: E(4000), firstPrice: E("1.5"), firstTitle: "Ovens", firstDescription: "Ovens and permits", maxCoinsPerPurchase: E(300) });
    expect(await flow.name()).to.equal("Bakery");
    expect(await flow.symbol()).to.equal("BRD");
    expect(await flow.getInitialSupply()).to.equal(E(8000));
    expect(await flow.getUnallocatedTokens()).to.equal(E(4000));
    expect((await flow.getMilestone(0)).title).to.equal("Ovens");
    await flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(300) }); // the custom cap allows 300
    expect(await flow.balanceOf(alice.address)).to.equal(E(200));
    await expect(flow.connect(alice).buyCurrentOpenMilestoneTokens({ value: E(301) })).to.be.revertedWith("Transaction exceeds maximum ETH limit");
    await expect(flow.addMilestone(E(1), E("0.9"), "x", "y")).to.be.revertedWith("Price per token must be at least the minimum defined");
    await expect(flow.addMilestone(E(4001), E(1), "x", "y")).to.be.revertedWith("Allocation exceeds remaining supply");
  });

  it("rejects inconsistent settings at deployment", async function () {
    const [owner] = await ethers.getSigners();
    const F = await ethers.getContractFactory(NAME);
    await expect(F.deploy(owner.address, { ...DEFAULTS, totalSupply: 0 })).to.be.revertedWith("Supply must be above zero");
    await expect(F.deploy(owner.address, { ...DEFAULTS, firstTokens: E(400000) })).to.be.revertedWith("First milestone must fit the supply");
    await expect(F.deploy(owner.address, { ...DEFAULTS, firstPrice: E("0.5") })).to.be.revertedWith("First price must be at least the minimum price");
    await expect(F.deploy(owner.address, { ...DEFAULTS, maxCoinsPerPurchase: 0 })).to.be.revertedWith("Purchase cap must be above zero");
  });
});
