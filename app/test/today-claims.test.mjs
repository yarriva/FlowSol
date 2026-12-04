// I10-1: what the console and supporter app say about a project on today's live contract (0.1.68),
// each statement checked on the 0.1.68 bytecode (D36). The texts are read from the pages themselves.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSandbox } from "../src/engine.js";
import ARTIFACTS from "../src/artifacts.json" with { type: "json" };

const DAY = 86400;
const page = (f) => fs.readFileSync(new URL("../../web/app/" + f, import.meta.url), "utf8");
const CONSOLE = page("console.html"), SUPPORT = page("support.html");
const has = (src, t) => assert.ok(src.includes(t), "no longer on the page: " + t);
const FNS = ARTIFACTS["0.1.68"].abi.filter((x) => x.type === "function").map((x) => x.name);
async function setup() {
  const s = await createSandbox({ version: "0.1.68" }); const [maya, sam, noa, avi] = s.accounts, p = s.units.parse;
  return { s, maya, sam, noa, avi, p, buy: (who, c) => s.call("buyCurrentOpenMilestoneTokens", [], { from: who.address, value: p(c) }) };
}
const isOwner = async (s, a) => (await s.read("owner")).toLowerCase() === a.address.toLowerCase();

test("no payout: closing moves the unsold tokens to the creator, and the coins stay in the contract", async () => {
  has(SUPPORT, "It has no function that pays money out, not even to the creator, and closing a milestone doesn't change that.");
  has(SUPPORT, "the coins stay in the contract: today's contract never pays them out.");
  has(CONSOLE, "Its unsold tokens move to you. The coins stay in the contract, because today's contract can't pay them out.");
  for (const f of ["withdrawReleasedFunds", "setProjectStatus"]) assert.ok(!FNS.includes(f), f);
  has(CONSOLE, "Not in today's contract: collecting money, and marking the project completed or archived.");
  const { s, maya, sam, p, buy } = await setup(); await buy(sam, "27.2");
  const coins = await s.balanceOf(maya.address), tokens = await s.read("balanceOf", [maya.address]);
  const r = await s.call("approveFinishMilestone", [0]); assert.ok(r.ok);
  assert.equal(await s.balanceOf(maya.address), coins); // nothing paid out to the creator
  assert.equal(await s.balanceOf(s.contract), p("27.2"));
  assert.equal((await s.read("balanceOf", [maya.address])) - tokens, p("89990"));
});

test("no supply check for a new milestone (F19)", async () => {
  has(CONSOLE, "Today's contract doesn't check this against the tokens left (FINDINGS F19)");
  const { s, p } = await setup();
  assert.ok((await s.call("addMilestone", [p("999999"), p("1"), "x", "y"])).ok);
});

test("the sold counter is filled on close, and no event keeps the real figure (F4)", async () => {
  has(CONSOLE, "The contract fills its sold counter when a milestone closes, so it doesn't keep the real sales figure (FINDINGS F4)");
  const { s, sam, p, buy } = await setup(); await buy(sam, "27.2");
  const r = await s.call("approveFinishMilestone", [0]);
  assert.equal((await s.read("getMilestone", [0]))[2], p("90000"));
  assert.ok(!r.logs.some((l) => l.name === "MilestoneClosed"));
});

test("giving up ownership: nobody owns it, owner actions are refused, purchases continue, no handover ever", async () => {
  has(CONSOLE, "Nobody owns it afterwards: no milestone can be added, opened, paused or closed again, and the handover to the top supporter can never happen. Purchases into an open milestone continue. The next version refuses this.");
  const { s, sam, noa, p, buy } = await setup(); await buy(sam, "27.2");
  assert.ok((await s.call("renounceOwnership")).ok);
  assert.equal(await s.read("owner"), "0x0000000000000000000000000000000000000000");
  for (const [fn, a] of [["addMilestone", [p("10"), p("1"), "x", "y"]], ["approveFinishMilestone", [0]], ["setMilestoneStatus", [0, 1]], ["updateMilestoneStatus", [0, 1]]])
    assert.match((await s.call(fn, a)).error, /^OwnableUnauthorizedAccount/, fn);
  s.advance(181 * DAY); assert.ok((await buy(noa, "2.72")).ok);
  assert.equal(await s.read("owner"), "0x0000000000000000000000000000000000000000");
  const t = await createSandbox(); assert.equal((await t.call("renounceOwnership")).error, "Renouncing ownership is disabled");
});

test("supporters can't trigger the handover; the creator's own return does it, pauses the project and still carries out the action", async () => {
  has(SUPPORT, "In today's contract supporters can't hand control over. After 180 days of silence, the handover happens only when the creator comes back and uses the contract: that same action gives control to the top supporter on the contract's list and pauses the project, and the creator's action is still carried out.");
  assert.ok(!FNS.includes("triggerInactivityTakeover"));
  const { s, sam, p, buy } = await setup(); await buy(sam, "27.2"); s.advance(181 * DAY);
  assert.ok((await s.call("addMilestone", [p("1000"), p("3"), "x", "y"])).ok);
  assert.equal(await s.read("getMilestoneCount"), 2n); // carried out
  assert.ok(await isOwner(s, sam)); assert.match(await s.read("getProjectStatus"), /^Pause/);
});

test("while paused: purchases into an open milestone are accepted; adding and closing are refused; opening or pausing works", async () => {
  has(SUPPORT, "The project is paused, yet today's contract still accepts purchases into");
  has(CONSOLE, "The project is paused, so no milestone can be added or closed. Today's contract still accepts purchases into an open milestone while paused. You can still open or pause milestones.");
  const { s, sam, noa, p, buy } = await setup(); await buy(sam, "27.2"); s.advance(181 * DAY);
  await s.call("addMilestone", [p("1000"), p("3"), "x", "y"]); // hands over to Sam and pauses
  assert.ok((await buy(noa, "2.72")).ok);
  assert.equal((await s.call("addMilestone", [p("10"), p("1"), "x", "y"], { from: sam.address })).error, "Project is not active");
  assert.equal((await s.call("approveFinishMilestone", [0], { from: sam.address })).error, "Project is not active");
  assert.ok((await s.call("updateMilestoneStatus", [0, 1], { from: sam.address })).ok);
  assert.ok((await s.call("updateMilestoneStatus", [1, 0], { from: sam.address })).ok);
});

test("the top-supporter list is updated only by purchases: sending tokens doesn't change it", async () => {
  has(SUPPORT, "In today's contract the list of top supporters behind the handover is updated only by purchases, so sending tokens doesn't change it.");
  has(SUPPORT, "The list is updated only by purchases, so it can name someone who has since sent all their tokens away.");
  const { s, sam, noa, avi, p, buy } = await setup(); await buy(sam, "27.2"); await buy(noa, "5.44");
  await s.call("transfer", [avi.address, p("10")], { from: sam.address }); // Sam now holds nothing
  s.advance(181 * DAY); await s.call("addMilestone", [p("10"), p("1"), "x", "y"]); // the creator's return triggers the handover
  assert.ok(await isOwner(s, sam));
  assert.equal(await s.read("balanceOf", [sam.address]), 0n);
});

test("the status line's countdown runs to 270 days, and the read fails after 270 (F13)", async () => {
  has(SUPPORT, "The contract's countdown is wrong: it runs to 270 days, not 180 (FINDINGS F13).");
  has(SUPPORT, "After 270 days of silence the contract can't even answer this question: the read fails (FINDINGS F13).");
  const { s } = await setup();
  s.advance(196 * DAY); assert.match(await s.read("getOwnerStatus"), new RegExp(`: ${74 * DAY} seconds`));
  s.advance(75 * DAY); await assert.rejects(s.read("getOwnerStatus"));
});
