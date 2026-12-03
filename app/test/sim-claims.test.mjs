// I6-2: every message of the home page's simple simulator (web/assets/sim.js) is either checked against the
// real bytecode of the version it speaks for, or explicitly marked as the simulator's own wording.
// A new or changed message that is in neither list fails the first test.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSandbox } from "../src/engine.js";

const SIM = fs.readFileSync(new URL("../../web/assets/sim.js", import.meta.url), "utf8");
const DAY = 86400;
const messages = [...SIM.matchAll(/say\((`[^`]*`|"[^"]*")/g), ...SIM.matchAll(/msg \+= (`[^`]*`|"[^"]*")/g)].map((m) => m[1].slice(1, -1));

async function setup(version) {
  const s = await createSandbox({ version });
  const [maya, sam, noa] = s.accounts, p = s.units.parse;
  const buy = (who, coins) => s.call("buyCurrentOpenMilestoneTokens", [], { from: who.address, value: p(coins) });
  return { s, maya, sam, noa, p, buy };
}

// Contract claims: a distinctive piece of the message, and a check on the bytecode it speaks for.
const CLAIMS = {
  "There's no open step to back right now.": async () => {
    for (const v of ["0.1.68", "v0.2.0"]) { const { s, sam, buy } = await setup(v); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]); assert.equal((await buy(sam, "2.72")).ok, false, v); }
  },
  "the next version refuses new purchases": async () => {
    const { s, sam, noa, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); s.advance(181 * DAY);
    assert.ok((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok);
    assert.equal((await buy(noa, "2.72")).error, "Project is not active");
  },
  "today's contract still accepts the purchase": async () => {
    const { s, sam, noa, buy, p } = await setup("0.1.68"); await buy(sam, "27.2"); s.advance(181 * DAY);
    assert.ok((await s.call("addMilestone", [p("1000"), p("2.72"), "x", "y"])).ok); // the creator's return pauses it
    assert.match(await s.read("getProjectStatus"), /^Pause/);
    assert.ok((await buy(noa, "2.72")).ok);
  },
  "It's locked for this step until the step is closed.": async () => {
    const { s, sam, buy, p } = await setup("v0.2.0"); await buy(sam, "27.2");
    assert.equal(await s.read("getMilestoneFunds", [0]), p("27.2"));
    assert.equal((await s.call("withdrawReleasedFunds")).error, "No released funds");
  },
  "It goes into the contract.": async () => {
    const { s, sam, buy, p } = await setup("0.1.68"); await buy(sam, "27.2");
    assert.equal(await s.balanceOf(s.contract), p("27.2"));
  },
  "You're no longer in control. Ownership moved to the largest supporter.": async () => {
    const { s, sam, noa, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); s.advance(181 * DAY);
    await s.call("triggerInactivityTakeover", [], { from: noa.address });
    assert.match((await s.call("approveFinishMilestone", [0])).error, /^OwnableUnauthorizedAccount/);
  },
  "unsold tokens go to the creator.": async () => {
    for (const v of ["0.1.68", "v0.2.0"]) { const { s, maya, sam, buy, p } = await setup(v); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]); assert.equal(await s.read("balanceOf", [maya.address]), p("89990"), v); }
  },
  "is released to the creator.": async () => {
    const { s, sam, buy, p } = await setup("v0.2.0"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
    assert.equal(await s.read("getReleasedFunds"), p("27.2"));
  },
  "The money raised stays in the contract, because today's version has no way to pay it out.": async () => {
    const { s, sam, buy, p } = await setup("0.1.68"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
    assert.equal(await s.balanceOf(s.contract), p("27.2"));
    assert.equal(s.has("withdrawReleasedFunds"), false);
  },
  "The creator marks the project Completed, and no step can be reopened.": async () => {
    const { s, sam, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
    assert.ok((await s.call("setProjectStatus", [2])).ok);
    assert.equal((await s.call("setMilestoneStatus", [0, 0])).ok, false);
  },
  "today's contract has no way to mark the project completed.": async () => {
    const { s } = await setup("0.1.68"); assert.equal(s.has("setProjectStatus"), false);
  },
  "Today's contract has no withdraw function.": async () => {
    const { s } = await setup("0.1.68"); assert.equal(s.has("withdrawReleasedFunds"), false);
  },
  "Only the current owner can withdraw.": async () => {
    const { s, sam, noa, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]); s.advance(181 * DAY);
    await s.call("triggerInactivityTakeover", [], { from: noa.address });
    assert.match((await s.call("withdrawReleasedFunds")).error, /^OwnableUnauthorizedAccount/);
  },
  "Nothing released yet. Money unlocks when a step is closed.": async () => {
    const { s, sam, buy } = await setup("v0.2.0"); await buy(sam, "27.2");
    assert.equal((await s.call("withdrawReleasedFunds")).error, "No released funds");
  },
  "The creator withdraws": async () => {
    const { s, maya, sam, buy, p } = await setup("v0.2.0"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
    const before = await s.balanceOf(maya.address); assert.ok((await s.call("withdrawReleasedFunds")).ok);
    assert.equal((await s.balanceOf(maya.address)) - before, p("27.2"));
  },
  "The project is completed. Nothing to protect.": async () => {
    const { s, sam, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]); await s.call("setProjectStatus", [2]); s.advance(181 * DAY);
    assert.equal((await s.call("triggerInactivityTakeover", [], { from: sam.address })).ok, false);
  },
  "today's contract won't let them. Only the silent creator's own action could trigger it.": async () => {
    const { s, maya, sam, buy } = await setup("0.1.68"); await buy(sam, "27.2"); s.advance(181 * DAY);
    assert.equal(s.has("triggerInactivityTakeover"), false);
    assert.match((await s.call("updateMilestoneStatus", [0, 1], { from: sam.address })).error, /^OwnableUnauthorizedAccount/);
    assert.ok((await s.call("addMilestone", [s.units.parse("1000"), s.units.parse("2.72"), "x", "y"], { from: maya.address })).ok);
    assert.equal((await s.read("owner")).toLowerCase(), sam.address.toLowerCase());
  },
  "Control has already moved to the largest supporter.": async () => {
    const { s, sam, noa, buy } = await setup("v0.2.0"); await buy(sam, "27.2"); s.advance(181 * DAY);
    await s.call("triggerInactivityTakeover", [], { from: noa.address });
    assert.equal((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok, false);
  },
  "no supporter holds tokens yet, so there's nobody to take over.": async () => {
    const { s, noa } = await setup("v0.2.0"); s.advance(181 * DAY);
    assert.equal((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok, false);
  },
  "money released and not yet withdrawn now goes to the new owner. Money for the open step stays locked.": async () => {
    // the largest holder takes over, the project is paused until the new owner restarts it, released money
    // not yet withdrawn goes to the new owner, and the open step's money stays locked for it
    const { s, maya, sam, noa, buy, p } = await setup("v0.2.0");
    await buy(sam, "27.2"); await s.call("approveFinishMilestone", [0]);
    await s.call("addMilestone", [p("1000"), p("2.72"), "Two", "y"]); await s.call("setMilestoneStatus", [1, 0]);
    await buy(noa, "5.44"); s.advance(181 * DAY);
    assert.ok((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok);
    assert.equal((await s.read("owner")).toLowerCase(), sam.address.toLowerCase()); // Sam holds 10 tokens, Noa 2
    assert.match((await s.call("withdrawReleasedFunds", [], { from: maya.address })).error, /^OwnableUnauthorizedAccount/);
    assert.match(await s.read("getProjectStatus"), /^Pause/);
    assert.equal(await s.read("getMilestoneFunds", [1]), p("5.44"));
    const newOwner = await s.read("owner");
    const before = await s.balanceOf(newOwner);
    assert.ok((await s.call("withdrawReleasedFunds", [], { from: newOwner })).ok);
    assert.equal((await s.balanceOf(newOwner)) - before, p("27.2"));
    assert.ok((await s.call("updateOwnerLastActivity", [], { from: newOwner })).ok);
    assert.match(await s.read("getProjectStatus"), /^Active/);
  },
};

// The simulator's own wording: no claim about what a contract does.
const MODEL = {
  "This step is fully funded.": "the simulator's own amounts",
  "The project is already completed.": "the simulator's state",
  "The creator is back and reactivates the project.": "not reachable in the simulator: it pauses only when control has moved away from the creator",
  "The creator opens the next step": "the simulator's steps are fixed in advance",
  "Welcome. Back the open step": "help text",
  "Started over.": "help text",
  "project tokens. ${where}": "the amount line; its two endings are checked above",
};

test("every simulator message is classified", () => {
  assert.ok(messages.length >= 20, "found " + messages.length);
  const keys = [...Object.keys(CLAIMS), ...Object.keys(MODEL)];
  const loose = messages.filter((m) => !keys.some((k) => m.includes(k) || k.includes(m)));
  assert.deepEqual(loose, [], "unclassified simulator messages");
  for (const k of keys) assert.ok(SIM.includes(k) || messages.some((m) => m.includes(k)), "no longer in sim.js: " + k);
});

for (const [claim, check] of Object.entries(CLAIMS)) test("sim claim holds on the real bytecode: " + claim, check);
