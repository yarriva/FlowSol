// Checks the plain-number helper (web/assets/amounts.js) against ethers.parseEther.
const { expect } = require("chai");
const { ethers } = require("hardhat");
const A = require("../../web/assets/amounts.js");

describe("Plain-number helper (web/assets/amounts.js)", function () {
  it("matches ethers.parseEther for typical and edge values", function () {
    for (const v of ["0", "1", "2.72", "1000", "90000", "0.85", "0.000000000000000001", "360000", "3.264", "1,000", "12345.678901234567890123".slice(0, 24)]) {
      const clean = v.replace(/,/g, "");
      expect(A.toUnits(v), v).to.equal(ethers.parseEther(clean).toString());
    }
  });
  it("rejects input that isn't a plain number", function () {
    for (const v of ["", "abc", "1e18", "-5", "1.2.3", "0.0000000000000000001"]) expect(() => A.toUnits(v), v).to.throw();
  });
  it("computes the largest purchase under the cap", function () {
    expect(A.fromUnits(A.maxTokensPerPurchase("50", "2.72")).slice(0, 6)).to.equal("18.382");
    expect(A.fromUnits(A.maxTokensPerPurchase("50", "1"))).to.equal("50");
  });
});
