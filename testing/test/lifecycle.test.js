// Stage 9: full lifecycle simulation with invariants after every step, for several seeds.
const { expect } = require("chai");
const hre = require("hardhat");
const { runLifecycle } = require("../scripts/lib/lifecycle");

describe("Lifecycle simulation, template v0.2 (local network)", function () {
  this.timeout(120000);
  for (const seed of [1, 42, 2026]) {
    it(`seed ${seed}: 3 milestones, 12 supporters, resale, rejected over-allocation, completion, and money and supply invariants hold at every step`, async function () {
      if (hre.__SOLIDITY_COVERAGE_RUNNING) this.skip();
      const r = await runLifecycle(hre, { seed, supporters: 12 });
      expect(r.allInvariantsHeld).to.equal(true);
      expect(r.finalStatus).to.equal("Completed");
      expect(r.milestones).to.equal(3);
    });
  }
});
