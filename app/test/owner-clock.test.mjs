// I18-2 (FINDINGS F31): only "I'm still active" (updateOwnerLastActivity) restarts the 180-day count, on every version.
// The creator console's clock line and handover confirmation rest on these results.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import { LIVE_SETTINGS } from "../../web/app/compare.js";

const DAY = 86400, T = (n) => BigInt(n) * 10n ** 18n;
const setup = async (v) => { const s = await createSandbox({ version: v, config: v === "0.1.68" ? undefined : LIVE_SETTINGS }); await s.call("buyCurrentOpenMilestoneTokens", [], { from: s.accounts[1].address, value: s.units.parse("27.2") }); return s; };
const owner = async (s) => { const o = String(await s.read("owner")).toLowerCase(); return s.accounts.find((a) => a.address.toLowerCase() === o)?.name; };
const ACTS = [
  ["add a milestone", "addMilestone", () => [T(1000), T(1), "x", "x"]],
  ["close the milestone", "approveFinishMilestone", () => [0]],
  ["pause the milestone", "setMilestoneStatus", () => [0, 1]],
  ["pause it the other way", "updateMilestoneStatus", () => [0, 1]],
  ["collect", "withdrawReleasedFunds", () => [], true],
  ["mark completed", "setProjectStatus", () => [2], true],
  ["hand the project over", "transferOwnership", (s) => [s.accounts[4].address]],
];

for (const v of ["0.1.68", "configurable", "v0.2-committed"]) {
  for (const [name, fn, args, afterClose] of ACTS) {
    test(`${v}: "${name}" doesn't restart the 180-day count`, async (t) => {
      const s = await setup(v); if (!s.has(fn)) return t.skip("not in this contract");
      if (afterClose) await s.call("approveFinishMilestone", [0], { from: s.accounts[0].address });
      s.advance(10 * DAY); const t0 = await s.read("getLastOwnerActivityTimestamp");
      assert.equal((await s.call(fn, args(s), { from: s.accounts[0].address })).ok, true);
      assert.equal(await s.read("getLastOwnerActivityTimestamp"), t0);
    });
  }
  test(`${v}: "I'm still active" restarts it`, async () => {
    const s = await setup(v); s.advance(10 * DAY); const t0 = await s.read("getLastOwnerActivityTimestamp");
    await s.call("updateOwnerLastActivity", [], { from: s.accounts[0].address });
    assert.ok((await s.read("getLastOwnerActivityTimestamp")) > t0);
  });
  test(`${v}: handed over after 181 silent days, the new owner loses control at once`, async () => {
    const s = await setup(v), A = s.accounts; s.advance(181 * DAY);
    assert.equal((await s.call("transferOwnership", [A[4].address], { from: A[0].address })).ok, true);
    assert.equal(await owner(s), "Lea");
    if (v === "0.1.68") assert.equal((await s.call("approveFinishMilestone", [0], { from: A[4].address })).ok, true);
    else assert.equal((await s.call("triggerInactivityTakeover", [], { from: A[2].address })).ok, true);
    assert.equal(await owner(s), "Sam");
  });
  test(`${v}: handed over at day 100, the count runs on from day 100 unless the new owner confirms`, async () => {
    for (const confirm of [false, true]) {
      const s = await setup(v), A = s.accounts; s.advance(100 * DAY);
      await s.call("transferOwnership", [A[4].address], { from: A[0].address });
      if (confirm) await s.call("updateOwnerLastActivity", [], { from: A[4].address });
      s.advance(81 * DAY);
      const r = v === "0.1.68" ? await s.call("approveFinishMilestone", [0], { from: A[4].address }) : await s.call("triggerInactivityTakeover", [], { from: A[2].address });
      if (v !== "0.1.68") assert.equal(r.ok, !confirm);
      assert.equal(await owner(s), confirm ? "Lea" : "Sam");
    }
  });
}

// I18-3 neighbour: handed to the largest holder after 181 silent days
test("handed to the largest holder after 181 silent days: the next version finds no one else; 0.1.68 keeps control with them but pauses", async () => {
  for (const v of ["0.1.68", "configurable"]) {
    const s = await setup(v), A = s.accounts; s.advance(181 * DAY);
    await s.call("transferOwnership", [A[1].address], { from: A[0].address });
    if (v === "0.1.68") { assert.equal((await s.call("approveFinishMilestone", [0], { from: A[1].address })).ok, true); assert.match(String(await s.read("getProjectStatus")), /^Pause/); }
    else assert.match((await s.call("triggerInactivityTakeover", [], { from: A[2].address })).error, /No eligible investor/);
    assert.equal(await owner(s), "Sam");
  }
});
