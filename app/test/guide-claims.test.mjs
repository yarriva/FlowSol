// I7-1: statements about contract behavior in the supporter and creator guides, each checked on the bytecode
// it speaks for ("today" = 0.1.68, "next" = v0.2.0, unmarked = both). Each test first finds its statement in the
// guide, so a reworded statement fails until its check is reviewed.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSandbox } from "../src/engine.js";

const text = (f) => fs.readFileSync(new URL("../../web/" + f, import.meta.url), "utf8").replace(/<[^>]*>/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ");
const GUIDE = { s: text("guide-supporters.html"), c: text("guide-creators.html") };
const DAY = 86400, BOTH = ["0.1.68", "v0.2.0"];
async function setup(version) {
  const s = await createSandbox({ version }); const [maya, sam, noa, avi, lea, omer] = s.accounts, p = s.units.parse;
  return { s, maya, sam, noa, avi, lea, omer, p, buy: (who, c) => s.call("buyCurrentOpenMilestoneTokens", [], { from: who.address, value: p(c) }) };
}
const claim = (g, statement, fn) => test(statement, async () => { assert.ok(GUIDE[g].includes(statement), "statement no longer in the guide: " + statement); await fn(); });

// ---- supporter guide
claim("s", "\"Sold\" on a closed milestone shows the full amount in today's contract, even if not everything was sold, because unsold tokens are counted as sold when the creator closes it. The next version does the same, but also records the real sales figure in the event it logs when the milestone closes.", async () => {
  for (const v of BOTH) {
    const { s, sam, p, buy } = await setup(v); await buy(sam, "27.2"); const r = await s.call("approveFinishMilestone", [0]);
    assert.equal((await s.read("getMilestone", [0]))[2], p("90000"), v);
    const closed = r.logs.find((l) => l.name === "MilestoneClosed");
    if (v === "v0.2.0") assert.equal(closed.args[1], String(p("10"))); else assert.equal(closed, undefined);
  }
});

claim("s", "If you see more than one, today's contract sends your purchase to the earliest one.", async () => {
  const { s, sam, p, buy } = await setup("0.1.68");
  await s.call("addMilestone", [p("1000"), p("3"), "Two", "y"]);
  assert.ok((await s.call("setMilestoneStatus", [1, 0])).ok); // today two milestones can be open at once
  await buy(sam, "27.2");
  assert.equal((await s.read("getMilestone", [0]))[2], p("10"));
  assert.equal((await s.read("getMilestone", [1]))[2], 0n);
});

claim("s", "Everything you send is turned into tokens. There's no refund of \"extra\", only tiny rounding leftovers.", async () => {
  for (const v of BOTH) {
    const { s, sam, p, buy } = await setup(v); const before = await s.balanceOf(sam.address);
    assert.ok((await buy(sam, "27.3")).ok, v);
    const tokens = await s.read("balanceOf", [sam.address]), spent = before - (await s.balanceOf(sam.address));
    assert.equal(spent, p("27.3"), v + ": nothing refunded at this amount");
    assert.ok(tokens > p("10.03") && tokens < p("10.04"), v + ": " + s.units.format(tokens) + " tokens");
  }
});

claim("s", "One purchase is capped (in the live project at 50 coins, about 18 tokens).", async () => {
  for (const v of BOTH) {
    const { s, sam, p, buy } = await setup(v);
    assert.equal((await buy(sam, "50.01")).error, "Transaction exceeds maximum ETH limit", v);
    assert.ok((await buy(sam, "50")).ok, v);
    const t = Number(s.units.format(await s.read("balanceOf", [sam.address]))); assert.ok(t > 18 && t < 19, v + ": " + t);
  }
});

claim("s", "180 days of silence Any supporter presses \"hand over\" Control goes to the largest holder Buying pauses until the new owner restarts", async () => {
  const { s, sam, noa, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); await buy(noa, "5.44");
  s.advance(179 * DAY); assert.equal((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok, false);
  s.advance(2 * DAY); assert.ok((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok);
  assert.equal((await s.read("owner")).toLowerCase(), sam.address.toLowerCase());
  assert.equal((await buy(noa, "2.72")).ok, false);
  await s.call("updateOwnerLastActivity", [], { from: sam.address });
  assert.ok((await buy(noa, "2.72")).ok);
});

claim("s", "That's how the next version works. The new owner then decides when the open milestone is done, and receives that milestone's money.", async () => {
  const { s, sam, noa, p, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); s.advance(181 * DAY);
  await s.call("triggerInactivityTakeover", [], { from: noa.address }); await s.call("updateOwnerLastActivity", [], { from: sam.address });
  assert.ok((await s.call("approveFinishMilestone", [0], { from: sam.address })).ok);
  const b = await s.balanceOf(sam.address); await s.call("withdrawReleasedFunds", [], { from: sam.address });
  assert.equal((await s.balanceOf(sam.address)) - b, p("27.2"));
});

claim("s", "A creator could move unsold tokens to a second wallet that then wins, or someone could buy the most tokens at the last moment.", async () => {
  { // a second wallet
    const { s, maya, sam, omer, p, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
    await s.call("transfer", [omer.address, p("89990")], { from: maya.address }); s.advance(181 * DAY);
    assert.ok((await s.call("triggerInactivityTakeover", [], { from: omer.address })).ok);
    assert.equal((await s.read("owner")).toLowerCase(), omer.address.toLowerCase());
  }
  { // the last moment: after 180 days the project still sells until someone hands over
    const { s, sam, avi, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); s.advance(181 * DAY);
    assert.ok((await buy(avi, "50")).ok);
    assert.ok((await s.call("triggerInactivityTakeover", [], { from: avi.address })).ok);
    assert.equal((await s.read("owner")).toLowerCase(), avi.address.toLowerCase());
  }
});

claim("s", "In the live contract, money raised stays locked in the contract.", async () => {
  const { s, sam, p, buy } = await setup("0.1.68"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
  assert.equal(await s.balanceOf(s.contract), p("27.2")); assert.equal(s.has("withdrawReleasedFunds"), false);
});

// ---- creator guide
claim("c", "FlowSol, FLW Total supply All the tokens your project will ever have 360,000 First milestone tokens How many tokens the first step offers 90,000 (25%) First milestone price Price of one token, in the network's coin 2.72 POL Minimum price The floor for any future milestone 0.85 POL Purchase limit The most coins one purchase can send 50 Commitment text A public promise supporters can read on-chain Transparency until version 1.0.0", async () => {
  for (const v of BOTH) {
    const { s, sam, p, buy } = await setup(v);
    assert.equal(await s.read("name"), "FlowSol", v); assert.equal(await s.read("symbol"), "FLW", v);
    assert.equal(await s.read("totalSupply"), p("360000"), v);
    const m = await s.read("getMilestone", [0]); assert.equal(m[0], p("90000"), v); assert.equal(m[1], p("2.72"), v);
    assert.match(await s.read("getProjectCommitment"), /transparency .* until version 1\.0\.0/i, v);
    assert.equal((await s.call("addMilestone", [p("10"), p("0.84"), "x", "y"])).ok, false, v);
    assert.ok((await s.call("addMilestone", [p("10"), p("0.85"), "x", "y"])).ok, v);
    assert.equal((await buy(sam, "50.01")).ok, false, v);
  }
});

claim("c", "You choose them once, and the total can never grow later.", async () => {
  for (const v of BOTH) { const { s } = await setup(v); for (const fn of ["mint", "burn", "increaseSupply"]) assert.equal(s.has(fn), false, v + " " + fn); }
});

claim("c", "When the work is done, close the milestone. Unsold tokens of that milestone come to you, and in the next version its money is released for you to withdraw.", async () => {
  for (const v of BOTH) {
    const { s, maya, sam, p, buy } = await setup(v); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
    assert.equal(await s.read("balanceOf", [maya.address]), p("89990"), v);
    if (v === "v0.2.0") assert.equal(await s.read("getReleasedFunds"), p("27.2"));
  }
});

claim("c", "Withdraw released money soon after closing a milestone: whatever is still in the contract at a handover goes to the new owner.", async () => {
  const { s, maya, sam, noa, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]); s.advance(181 * DAY);
  await s.call("triggerInactivityTakeover", [], { from: noa.address });
  assert.equal((await s.call("withdrawReleasedFunds", [], { from: maya.address })).ok, false);
  assert.ok((await s.call("withdrawReleasedFunds", [], { from: sam.address })).ok);
});

claim("c", "After the last milestone is closed, mark the project Completed. From then on no milestone can be reopened.", async () => {
  const { s, sam, p, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
  await s.call("addMilestone", [p("10"), p("3"), "Two", "y"]); // a waiting (not open) milestone
  assert.ok((await s.call("setProjectStatus", [2])).ok);
  assert.equal((await s.call("setMilestoneStatus", [0, 0])).ok, false);
  assert.equal((await s.call("setMilestoneStatus", [1, 0])).ok, false);
});

claim("c", "Marking a project completed is part of the next version. The live contract has no way to do it.", async () => {
  const { s } = await setup("0.1.68"); assert.equal(s.has("setProjectStatus"), false);
});
