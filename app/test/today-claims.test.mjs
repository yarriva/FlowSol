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
  // I17-2: the close confirmation now gives numbers from a copy (e2e i172); the claim's wording is pinned here
  has(CONSOLE, " The coins stay in the contract, because today's contract can't pay them out.");
  has(CONSOLE, "unsold tokens move to you, so you'll hold");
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

// I11-1: the three risk stories on today's contract, replayed on the 0.1.68 bytecode
import { SCENARIOS } from "../../web/app/scenarios.js";
async function replay(id) {
  const sc = SCENARIOS.find((x) => x.id === id); assert.equal(sc.contract, "0.1.68", id);
  const s = await createSandbox({ version: "0.1.68" }), out = [];
  for (const a of sc.actions) {
    if (a.advance) { s.advance(a.advance); continue; }
    const args = (a.args || []).map((x) => (x && typeof x === "object" && "$big" in x ? BigInt(x.$big) : x));
    out.push(await s.call(a.fn, args, { from: s.accounts[a.from || 0].address, value: a.value ? BigInt(a.value) : 0n }));
  }
  return { s, sc, out, last: out[out.length - 1] };
}
test("story F3: control goes to Sam, who sent all his tokens away", async () => {
  has(CONSOLE, "You hold no tokens: the list counts what was bought, and isn't updated when tokens are sent away (FINDINGS F3).");
  const { s, out } = await replay("today-sold"); const [, sam, , avi] = s.accounts;
  assert.ok(out.every((r) => r.ok));
  assert.ok(await isOwner(s, sam)); assert.equal(await s.read("balanceOf", [sam.address]), 0n);
  assert.equal(await s.read("balanceOf", [avi.address]), s.units.parse("10")); assert.match(await s.read("getProjectStatus"), /^Pause/);
});
test("story F16: Noa pays into the open milestone while the project is paused", async () => {
  const { s, out, last } = await replay("today-paused"); const [, sam] = s.accounts;
  assert.ok(out.every((r) => r.ok)); assert.ok(await isOwner(s, sam)); assert.match(await s.read("getProjectStatus"), /^Pause/);
  assert.equal(last.logs.filter((l) => l.name === "Transfer").length, 1); // Noa received tokens
});
test("story F19: a 300,000-token milestone is accepted while the contract holds 270,000, and can't be closed", async () => {
  has(CONSOLE, "Today's contract didn't check this when the milestone was added (FINDINGS F19). You can pause it and open another milestone.");
  const { s, sc, out, last } = await replay("today-oversized"); const p = s.units.parse;
  assert.match(sc.blurb, /300,000 tokens when the contract holds only 270,000/);
  assert.ok(out.slice(0, -1).every((r) => r.ok));
  assert.match(last.error, /^ERC20InsufficientBalance/); assert.ok(last.error.toLowerCase().includes(s.contract.toLowerCase()), "the contract's own balance is short");
  const { whyHtml, RULES_TODAY } = await import("../../web/app/why.js");
  assert.match(whyHtml({ fn: "approveFinishMilestone", ok: false, error: last.error, logs: [] }, { fmt: String, nameOf: String, contract: s.contract, rules: RULES_TODAY }), /✗ The contract holds the milestone's unsold tokens/);
  assert.ok((await s.call("setMilestoneStatus", [1, 1])).ok, "pausing it works");
  assert.ok((await s.call("addMilestone", [p("1000"), p("1"), "N", "d"])).ok && (await s.call("setMilestoneStatus", [2, 0])).ok, "another milestone can be opened");
});

// I11-3: once closings have moved the tokens to the creator, a purchase beyond what the contract holds is refused,
// and the buyer keeps the coins. The supporter app says so before the purchase.
test("a purchase beyond the tokens the contract holds is refused, and the buyer keeps the coins (F19)", async () => {
  has(SUPPORT, "Today's contract didn't check this when the milestone was added, and refuses any purchase of more than it holds (FINDINGS F19).");
  has(SUPPORT, "so it would refuse this purchase. Put in at most");
  has(SUPPORT, "is open, but the contract holds no tokens, so no purchase can go through (FINDINGS F19).");
  has(SUPPORT, "The coins stay in the contract: today's contract never pays them out.");
  const { s, maya, sam, p, buy } = await setup();
  for (const [fn, a] of [["approveFinishMilestone", [0]], ["addMilestone", [p("269990"), p("1"), "a", "d"]], ["setMilestoneStatus", [1, 0]], ["approveFinishMilestone", [1]], ["addMilestone", [p("1000"), p("1"), "b", "d"]], ["setMilestoneStatus", [2, 0]]])
    assert.ok((await s.call(fn, a)).ok, fn);
  assert.equal(await s.read("balanceOf", [s.contract]), p("10")); assert.equal(await s.read("balanceOf", [maya.address]), p("359990"));
  const coins = await s.balanceOf(sam.address), r = await buy(sam, "20");
  assert.match(r.error, /^ERC20InsufficientBalance/); assert.ok(r.error.toLowerCase().includes(s.contract.toLowerCase()));
  assert.equal(await s.balanceOf(sam.address), coins, "the refused purchase cost nothing");
  assert.ok((await buy(sam, "10")).ok); assert.equal(await s.read("balanceOf", [s.contract]), 0n);
  assert.match((await buy(sam, "1")).error, /^ERC20InsufficientBalance/);
});

// I13-1: what the supporter app says about a handover while a 0.1.68 project is paused
test("while paused, the creator's return can't hand control over: the triggering actions are refused, and restarting resets the clock", async () => {
  const sess = fs.readFileSync(new URL("../../web/app/session.js", import.meta.url), "utf8");
  assert.ok(sess.includes("While the project is paused, today's contract can't hand control over: the actions that would trigger it are refused, and restarting the project resets the 180 days."));
  const { s, maya, sam, p, buy } = await setup(); await buy(sam, "27.2");
  s.advance(181 * DAY); await s.call("addMilestone", [p("10"), p("1"), "x", "y"]); // hands over to Sam and pauses
  assert.ok(await isOwner(s, sam)); s.advance(181 * DAY); // Sam silent too
  for (const [fn, a] of [["addMilestone", [p("10"), p("1"), "x", "y"]], ["approveFinishMilestone", [0]]]) assert.equal((await s.call(fn, a, { from: sam.address })).error, "Project is not active", fn);
  assert.ok((await s.call("updateOwnerLastActivity", [], { from: sam.address })).ok); assert.match(await s.read("getProjectStatus"), /^Activ/);
  assert.ok((await s.call("addMilestone", [p("10"), p("1"), "x", "y"], { from: sam.address })).ok); assert.ok(await isOwner(s, sam), "no handover: the clock was reset");
});
