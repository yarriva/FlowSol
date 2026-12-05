// I14-3 review, FINDINGS F27: what a handover is worth in coins. After a handover the new owner restarts the
// project, closes the open milestone and withdraws its money (T1). A buyer who captures control this way
// gets back what they paid and the earlier supporters' money too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import { LIVE_SETTINGS } from "../../web/app/compare.js";

const DAY = 86400;
// Sam buys for 27.2; after `day` days Avi buys for 50 and asks for the handover. Whoever gets control then
// restarts the project, closes milestone 0 and withdraws. Returns the controller and their coin change.
async function capture(version, day, askAfter = 0, early = null) {
  const s = await createSandbox({ version, config: version === "0.1.68" ? undefined : LIVE_SETTINGS });
  const A = s.accounts, P = (x) => s.units.parse(x), f = s.units.format;
  const start = A.map(() => 0n); for (const i of [1, 3]) start[i] = await s.balanceOf(A[i].address);
  const ok = async (who, fn, args = [], value) => { const r = await s.call(fn, args, { from: A[who].address, value: value ? P(value) : 0n }); assert.ok(r.ok, `${version} ${fn}: ${r.error}`); };
  await ok(1, "buyCurrentOpenMilestoneTokens", [], "27.2");
  if (early) await ok(3, "buyCurrentOpenMilestoneTokens", [], early);
  s.advance(day * DAY); await ok(3, "buyCurrentOpenMilestoneTokens", [], "50");
  s.advance(askAfter * DAY);
  if (version === "0.1.68") await ok(0, "addMilestone", [10n ** 18n, (17n * 10n ** 17n) / 2n, "x", "x"]);
  else await ok(3, "triggerInactivityTakeover");
  const owner = String(await s.read("owner")).toLowerCase(), i = A.findIndex((a) => a.address.toLowerCase() === owner);
  await ok(i, "updateOwnerLastActivity"); await ok(i, "approveFinishMilestone", [0]);
  if (s.has("withdrawReleasedFunds")) await ok(i, "withdrawReleasedFunds");
  const d = (await s.balanceOf(A[i].address)) - start[i];
  return { who: A[i].name, net: (d < 0n ? "-" : "+") + f(d < 0n ? -d : d), held: f(await s.balanceOf(s.contract)) };
}

test("next version: a buyer who captures control after 180 days ends 27.2 coins up, the earlier supporter's money", async () => {
  assert.deepEqual(await capture("configurable", 181), { who: "Avi", net: "+27.2", held: "0" });
  assert.deepEqual(await capture("v0.2.0", 181), { who: "Avi", net: "+27.2", held: "0" });
});

test("P-S1: the same purchase after the deadline gives no control; on day 179 it still does, and still pays", async () => {
  // after the deadline the earlier supporter gets control, and with it the late buyer's 50 coins too (T1)
  assert.deepEqual(await capture("v0.2-committed", 181), { who: "Sam", net: "+50", held: "0" });
  assert.deepEqual(await capture("v0.2-committed", 179, 2), { who: "Avi", net: "+27.2", held: "0" });
});

test("today's contract: the captor gets control but no coins, because the money never leaves the contract", async () => {
  assert.deepEqual(await capture("0.1.68", 181), { who: "Avi", net: "-50", held: "77.2" });
});

// I15-3 review (D46 neighbour): Avi also bought a little before the deadline. P-S1 counts only that, so Sam keeps the lead.
test("P-S1: a small purchase before the deadline doesn't let the late purchase count", async () => {
  assert.deepEqual(await capture("v0.2-committed", 181, 0, "2.72"), { who: "Sam", net: "+52.72", held: "0" });
  assert.deepEqual(await capture("configurable", 181, 0, "2.72"), { who: "Avi", net: "+27.2", held: "0" });
});
