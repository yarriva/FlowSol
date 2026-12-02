// The sandbox engine runs the real bytecode: compare key behaviors with the Hardhat test expectations.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";

const E = (n) => BigInt(Math.round(n * 1e6)) * 10n ** 12n;
const DAY = 86400;

test("v0.2: deploy, buy, close, withdraw, complete", async () => {
  const s = await createSandbox();
  const [maya, sam] = s.accounts;
  assert.equal(await s.read("getVersion"), "0.2.0");
  assert.equal(await s.read("totalSupply"), 360000n * 10n ** 18n);
  const r = await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: E(27.2) });
  assert.ok(r.ok, r.error);
  assert.equal(await s.read("balanceOf", [sam.address]), 10n * 10n ** 18n);
  assert.equal(await s.read("getMilestoneFunds", [0]), E(27.2));
  assert.ok((await s.call("approveFinishMilestone", [0])).ok);
  const before = await s.balanceOf(maya.address);
  const w = await s.call("withdrawReleasedFunds");
  assert.ok(w.ok, w.error);
  assert.equal((await s.balanceOf(maya.address)) - before, E(27.2)); // no gas charged in the sandbox
  assert.ok(w.logs.some((l) => l.name === "FundsWithdrawn"));
  assert.ok((await s.call("setProjectStatus", [2])).ok);
  assert.match(await s.read("getProjectStatus"), /^Completed/);
});

test("v0.2: revert reasons are readable", async () => {
  const s = await createSandbox();
  const r = await s.call("withdrawReleasedFunds");
  assert.equal(r.ok, false);
  assert.equal(r.error, "No released funds");
  const r2 = await s.call("addMilestone", [1n, 10n ** 17n, "x", "y"]);
  assert.equal(r2.error, "Price per token must be at least the minimum defined");
});

test("v0.2: time travel and the takeover", async () => {
  const s = await createSandbox();
  const [, sam, noa] = s.accounts;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: E(27.2) });
  assert.equal((await s.call("triggerInactivityTakeover", [], { from: noa.address })).error, "Owner is not inactive");
  s.advance(181 * DAY);
  const t = await s.call("triggerInactivityTakeover", [], { from: noa.address });
  assert.ok(t.ok, t.error);
  assert.equal((await s.read("owner")).toLowerCase(), sam.address.toLowerCase());
});

test("0.1.68: the live contract's limits show up in the sandbox", async () => {
  const s = await createSandbox({ version: "0.1.68" });
  assert.equal(s.has("withdrawReleasedFunds"), false);
  assert.equal(s.has("setProjectStatus"), false);
  const [, sam] = s.accounts;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: E(27.2) });
  assert.ok((await s.call("approveFinishMilestone", [0])).ok);
  assert.equal(await s.balanceOf(s.contract), E(27.2)); // the money stays in the contract
});

test("configurable: a wizard-style project deploys with its own settings", async () => {
  const P = (n) => BigInt(Math.round(n * 1e6)) * 10n ** 12n;
  const config = { name: "Bakery", symbol: "BRD", totalSupply: P(8000), minPrice: P(1), commitment: "Open books.", firstTokens: P(4000), firstPrice: P(1.5), firstTitle: "Ovens", firstDescription: "Ovens and permits", maxCoinsPerPurchase: P(300) };
  const s = await createSandbox({ version: "configurable", config });
  assert.equal(await s.read("name"), "Bakery");
  assert.equal(await s.read("getUnallocatedTokens"), P(4000));
  const r = await s.call("buyCurrentOpenMilestoneTokens", [], { from: s.accounts[1].address, value: P(300) });
  assert.ok(r.ok, r.error);
  await assert.rejects(createSandbox({ version: "configurable", config: { ...config, firstPrice: P(0.5) } }), /First price must be at least the minimum price/);
});
