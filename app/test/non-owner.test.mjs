// I20-2: the say-it page warns "isn't the owner, so the contract should refuse this" (PREDICTIONS.md). Pinned here:
// every owner action the apps offer, made by a supporter, is refused on every version and leaves nothing changed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import { LIVE_SETTINGS } from "../../web/app/compare.js";

const T = (n) => BigInt(n) * 10n ** 18n;
const OWNER_ACTIONS = [["addMilestone", () => [T(1000), T(1), "x", "x"]], ["approveFinishMilestone", () => [0]], ["setMilestoneStatus", () => [0, 1]], ["updateMilestoneStatus", () => [0, 1]],
  ["setProjectStatus", () => [2]], ["withdrawReleasedFunds", () => []], ["updateOwnerLastActivity", () => []], ["transferOwnership", (s) => [s.accounts[1].address]], ["renounceOwnership", () => []]];

for (const v of ["0.1.68", "configurable", "v0.2-committed"]) for (const [fn, args] of OWNER_ACTIONS) {
  test(`${v}: ${fn} by a supporter is refused`, async (t) => {
    const s = await createSandbox({ version: v, config: v === "0.1.68" ? undefined : LIVE_SETTINGS }), A = s.accounts;
    if (!s.has(fn)) return t.skip("not in this contract");
    await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[1].address, value: s.units.parse("27.2") });
    const owner0 = await s.read("owner"), n0 = await s.read("getMilestoneCount"), st0 = Number((await s.read("getMilestone", [0])).status);
    const r = await s.call(fn, args(s), { from: A[1].address });
    assert.equal(r.ok, false); assert.match(r.error, /OwnableUnauthorizedAccount|caller is not the owner/i);
    assert.equal(await s.read("owner"), owner0); assert.equal(await s.read("getMilestoneCount"), n0);
    assert.equal(Number((await s.read("getMilestone", [0])).status), st0);
  });
}
