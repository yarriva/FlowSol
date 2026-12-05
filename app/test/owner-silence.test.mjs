// I17-3 review: what an owner's action does after more than 180 days of inactivity. The creator console's
// previews (I17-1, I17-2) rest on these results.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import { LIVE_SETTINGS } from "../../web/app/compare.js";

const DAY = 86400;
const setup = async (v) => { const s = await createSandbox({ version: v, config: v === "0.1.68" ? undefined : LIVE_SETTINGS }); await s.call("buyCurrentOpenMilestoneTokens", [], { from: s.accounts[1].address, value: s.units.parse("27.2") }); return s; };
const owner = async (s) => { const o = String(await s.read("owner")).toLowerCase(); return s.accounts.find((a) => a.address.toLowerCase() === o)?.name; };

for (const v of ["configurable", "v0.2-committed"]) {
  test(`${v}: closing after 181 days doesn't close; it only hands control over`, async () => {
    const s = await setup(v); s.advance(181 * DAY);
    assert.equal((await s.call("approveFinishMilestone", [0], { from: s.accounts[0].address })).ok, true);
    assert.equal(await owner(s), "Sam");
    assert.equal(Number((await s.read("getMilestone", [0])).status), 0); // still open
    assert.equal(await s.read("balanceOf", [s.accounts[0].address]), 0n);
  });
  test(`${v}: adding a milestone after 181 days doesn't add it; it only hands control over`, async () => {
    const s = await setup(v); const n = await s.read("getMilestoneCount"); s.advance(181 * DAY);
    assert.equal((await s.call("addMilestone", [10n ** 18n, 10n ** 18n, "x", "x"], { from: s.accounts[0].address })).ok, true);
    assert.equal(await owner(s), "Sam"); assert.equal(await s.read("getMilestoneCount"), n);
  });
  test(`${v}: collecting after 181 days works, triggers no handover and doesn't reset the clock`, async () => {
    const s = await setup(v); await s.call("approveFinishMilestone", [0], { from: s.accounts[0].address });
    const t0 = await s.read("getLastOwnerActivityTimestamp"); s.advance(181 * DAY);
    assert.equal((await s.call("withdrawReleasedFunds", [], { from: s.accounts[0].address })).ok, true);
    assert.equal(await owner(s), "Maya (creator)"); assert.equal(await s.read("getLastOwnerActivityTimestamp"), t0);
    assert.equal((await s.call("triggerInactivityTakeover", [], { from: s.accounts[1].address })).ok, true);
  });
}

test("0.1.68: closing after 181 days closes the milestone and also hands control over", async () => {
  const s = await setup("0.1.68"); s.advance(181 * DAY);
  assert.equal((await s.call("approveFinishMilestone", [0], { from: s.accounts[0].address })).ok, true);
  assert.equal(await owner(s), "Sam"); assert.equal(Number((await s.read("getMilestone", [0])).status), 2);
  assert.equal(s.units.format(await s.read("balanceOf", [s.accounts[0].address])), "89990");
});
