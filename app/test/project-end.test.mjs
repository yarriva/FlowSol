// I18-1 (FINDINGS F30): on the next version, marking a project completed or archived while a milestone is paused
// with coins in it locks those coins for good. The creator console's confirmation rests on these results.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import { LIVE_SETTINGS } from "../../web/app/compare.js";

for (const v of ["configurable", "v0.2-committed"]) for (const [st, name] of [[2, "completed"], [3, "archived"]]) {
  test(`${v}: ${name} with a paused milestone: its coins can't be released, collected or handed over`, async () => {
    const s = await createSandbox({ version: v, config: LIVE_SETTINGS }), A = s.accounts, M = A[0].address;
    await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[1].address, value: s.units.parse("27.2") });
    assert.equal((await s.call("setMilestoneStatus", [0, 1], { from: M })).ok, true);
    assert.equal((await s.call("setProjectStatus", [st], { from: M })).ok, true);
    // every state-changing function that could move the money, tried
    assert.match((await s.call("setMilestoneStatus", [0, 0], { from: M })).error, /Project is not active/);
    assert.match((await s.call("updateMilestoneStatus", [0, 0], { from: M })).error, /Project is closed/);
    assert.match((await s.call("approveFinishMilestone", [0], { from: M })).error, /Project is not active/);
    assert.match((await s.call("withdrawReleasedFunds", [], { from: M })).error, /No released funds/);
    for (const x of [0, 1]) assert.match((await s.call("setProjectStatus", [x], { from: M })).error, /Only Completed or Archived/);
    s.advance(181 * 86400);
    assert.match((await s.call("triggerInactivityTakeover", [], { from: A[1].address })).error, /Project is closed/);
    assert.equal(s.units.format(await s.balanceOf(s.contract)), "27.2");
    const fns = []; s.iface.forEachFunction((x) => { if (!["view", "pure"].includes(x.stateMutability)) fns.push(x.name); });
    assert.deepEqual(fns.sort(), ["addMilestone", "approve", "approveFinishMilestone", "buyCurrentOpenMilestoneTokens", "setMilestoneStatus", "setProjectStatus", "transfer", "transferFrom", "transferOwnership", "triggerInactivityTakeover", "updateMilestoneStatus", "updateOwnerLastActivity", "withdrawReleasedFunds"]);
  });
}

test("configurable: marking completed is refused while a milestone is open, so the open case can't lock money", async () => {
  const s = await createSandbox({ version: "configurable", config: LIVE_SETTINGS }), A = s.accounts;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[1].address, value: s.units.parse("27.2") });
  assert.match((await s.call("setProjectStatus", [2], { from: A[0].address })).error, /Close the active milestone first/);
});

// I18-3 (FINDINGS F32): after 180 silent days, ending the project is not replaced by a handover (unlike adding or
// closing, F29): it happens, and the handover is refused from then on.
for (const v of ["configurable", "v0.2-committed"]) for (const [st, name] of [[2, "completing"], [3, "archiving"]]) {
  test(`${v}: ${name} after 181 silent days happens, and blocks the handover for good`, async () => {
    const s = await createSandbox({ version: v, config: LIVE_SETTINGS }), A = s.accounts, M = A[0].address;
    await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[1].address, value: s.units.parse("27.2") });
    await s.call("setMilestoneStatus", [0, 1], { from: M }); s.advance(181 * 86400);
    assert.equal((await s.call("setProjectStatus", [st], { from: M })).ok, true);
    assert.equal(String(await s.read("owner")).toLowerCase(), M.toLowerCase());
    assert.match((await s.call("triggerInactivityTakeover", [], { from: A[1].address })).error, /Project is closed/);
  });
}
test("configurable: after 181 silent days, confirming first lets the owner open and close the paused milestone", async () => {
  const s = await createSandbox({ version: "configurable", config: LIVE_SETTINGS }), A = s.accounts, M = A[0].address;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[1].address, value: s.units.parse("27.2") });
  await s.call("setMilestoneStatus", [0, 1], { from: M }); s.advance(181 * 86400);
  for (const [fn, a] of [["updateOwnerLastActivity", []], ["setMilestoneStatus", [0, 0]], ["approveFinishMilestone", [0]]]) assert.equal((await s.call(fn, a, { from: M })).ok, true);
  assert.equal(String(await s.read("owner")).toLowerCase(), M.toLowerCase());
  assert.equal(s.units.format(await s.read("getReleasedFunds")), "27.2");
});
test("configurable: after 181 silent days with a milestone open, the owner can still pause it and end the project", async () => {
  const s = await createSandbox({ version: "configurable", config: LIVE_SETTINGS }), A = s.accounts, M = A[0].address;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[1].address, value: s.units.parse("27.2") }); s.advance(181 * 86400);
  assert.equal((await s.call("setMilestoneStatus", [0, 1], { from: M })).ok, true);
  assert.equal((await s.call("setProjectStatus", [2], { from: M })).ok, true);
  assert.equal(String(await s.read("owner")).toLowerCase(), M.toLowerCase());
  assert.match((await s.call("triggerInactivityTakeover", [], { from: A[1].address })).error, /Project is closed/);
});

// I19-2: a project paused by a handover, whose new owner then stays silent for 181 days
for (const v of ["configurable", "v0.2-committed"]) test(`${v}: paused by a handover, then 181 silent days: buying is refused, a supporter can ask again, the owner can still end it`, async () => {
  const mk = async () => { const s = await createSandbox({ version: v, config: LIVE_SETTINGS }), A = s.accounts;
    await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[1].address, value: s.units.parse("27.2") });
    await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[2].address, value: s.units.parse("5.44") });
    s.advance(181 * 86400); await s.call("triggerInactivityTakeover", [], { from: A[3].address }); s.advance(181 * 86400); return s; };
  let s = await mk(); const A = s.accounts;
  assert.match((await s.call("buyCurrentOpenMilestoneTokens", [], { from: A[3].address, value: s.units.parse("5") })).error, /Project is not active/);
  assert.equal((await s.call("triggerInactivityTakeover", [], { from: A[3].address })).ok, true);
  assert.equal(String(await s.read("owner")).toLowerCase(), A[2].address.toLowerCase()); // Noa
  s = await mk();
  assert.match((await s.call("setMilestoneStatus", [0, 1], { from: A[1].address })).error, /Project is not active/);
  assert.equal((await s.call("updateMilestoneStatus", [0, 1], { from: A[1].address })).ok, true);
  assert.equal((await s.call("setProjectStatus", [2], { from: A[1].address })).ok, true);
});
