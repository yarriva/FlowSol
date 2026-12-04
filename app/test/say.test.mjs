// R2 prototype: plain sentences -> one exact sandbox action, shown before it runs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSentence, units, EXAMPLES } from "../../web/app/say.js";

const names = ["Maya (creator)", "Sam", "Noa", "Avi", "Lea", "Omer", "Dana", "Yoni", "Tal", "Rina"];
const addr = (i) => "0x" + (i + 1).toString(16).padStart(40, "0").replace(/^0{2}/, "a1");
const ctx = { names, addr, ownerIdx: 0, openIdx: 1, openTitle: "First month of bread", pausedIdx: -1, pausedTitle: "", symbol: "BRD" };
const E = (n) => (BigInt(n) * 10n ** 18n).toString();

test("units converts plain numbers exactly and refuses anything else", () => {
  assert.equal(units("1,250.5"), "1250500000000000000000");
  assert.equal(units("0.000000000000000001"), "1");
  for (const bad of ["", "-1", "1e3", "abc", "1.0000000000000000001"]) assert.throws(() => units(bad));
});

test("every example sentence is understood", () => {
  const c = { ...ctx, pausedIdx: 2, pausedTitle: "Opening day" };
  for (const e of EXAMPLES) { const r = parseSentence(e, c); assert.ok(!r.error, `${e}: ${r.error}`); assert.ok(r.plain && r.call, e); }
});

test("a purchase names the buyer, the payment and the exact call", () => {
  const r = parseSentence("Noa buys for 50 coins.", ctx);
  assert.deepEqual(r.action, { fn: "buyCurrentOpenMilestoneTokens", from: 2, value: E(50), label: "Noa bought for 50 coins" });
  assert.match(r.call, /buyCurrentOpenMilestoneTokens\(\) from Noa, paying 50 coins/);
  assert.equal(parseSentence("please sam puts in 12.5", ctx).action.value, "12500000000000000000");
  assert.match(parseSentence("Noa buys for 50 coins", { ...ctx, openIdx: -1 }).warn, /No milestone is open/);
});

test("owner actions default to the current owner, and naming someone else warns before running", () => {
  assert.equal(parseSentence("Close the milestone", ctx).action.from, 0);
  assert.deepEqual(parseSentence("Close the milestone", ctx).action.args, [1]);
  assert.equal(parseSentence("collect the money", { ...ctx, ownerIdx: 1 }).action.from, 1);
  const r = parseSentence("Sam closes the milestone", ctx);
  assert.equal(r.action.from, 1); assert.match(r.plain, /Sam isn't the owner/);
  assert.match(parseSentence("Close the milestone", { ...ctx, openIdx: -1 }).error, /No milestone is open/);
});

test("time, transfers, new milestones and the handover", () => {
  assert.equal(parseSentence("wait six months", ctx).time, 180 * 86400);
  assert.equal(parseSentence("Wait 30 days", ctx).time, 30 * 86400);
  const g = parseSentence("Sam gives 10 tokens to Avi", ctx).action;
  assert.deepEqual(g, { fn: "transfer", from: 1, args: [addr(3), { $big: E(10) }], label: "Sam sent 10 tokens to Avi" });
  const a = parseSentence("Add a milestone of 1,000 tokens at 2 coins called Opening Day", ctx).action;
  assert.deepEqual(a.args, [{ $big: E(1000) }, { $big: E(2) }, "Opening Day", "Added from a plain sentence."]);
  assert.equal(parseSentence("Noa hands over control", ctx).action.fn, "triggerInactivityTakeover");
  assert.equal(parseSentence("hand over control", ctx).action.from, 1);
});

test("unknown people and sentences get a plain answer, never an action", () => {
  assert.match(parseSentence("Bob buys for 5 coins", ctx).error, /nobody called “bob”/);
  const r = parseSentence("make me rich", ctx); assert.ok(r.error && !r.action && r.suggestions.length);
  assert.ok(parseSentence("", ctx).error);
  assert.match(parseSentence("Sam gives 1 token to Sam", ctx).error, /yourself/);
  assert.match(parseSentence("wait 0 days", ctx).error, /whole number/);
});

// I10-2: "Say it" on today's live contract (0.1.68)
test("today's contract: every example is understood or explained, and each action runs on the 0.1.68 bytecode", async () => {
  const { EXAMPLES_TODAY } = await import("../../web/app/say.js");
  const { createSandbox } = await import("../src/engine.js");
  const ARTIFACTS = (await import("../src/artifacts.json", { with: { type: "json" } })).default;
  const fns = new Set(ARTIFACTS["0.1.68"].abi.filter((x) => x.type === "function").map((x) => x.name));
  const c = { ...ctx, today: true, pausedIdx: 2, pausedTitle: "Opening day" };
  for (const e of EXAMPLES_TODAY) {
    const r = parseSentence(e, c);
    if (r.error) { assert.match(r.error, /^(Today's contract|In today's contract) \(0\.1\.68\)/, e); continue; }
    if (r.action) assert.ok(fns.has(r.action.fn), `${e}: ${r.action.fn} isn't in 0.1.68`);
  }
  for (const t of ["Collect the money", "Noa hands over control", "Complete the project"]) assert.match(parseSentence(t, c).error, /0\.1\.68/, t);
  // the plain wording matches what the contract does: a purchase, then a close, leaves the coins in the contract
  assert.match(parseSentence("Close the milestone", c).plain, /The coins stay in the contract/);
  assert.match(parseSentence("Noa buys for 10 coins", c).plain, /The coins stay in the contract/);
  const s = await createSandbox({ version: "0.1.68" }); const [, sam] = s.accounts;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: s.units.parse("10") });
  const held = await s.balanceOf(s.contract); assert.ok(held > 0n);
  assert.ok((await s.call("approveFinishMilestone", [0])).ok); assert.equal(await s.balanceOf(s.contract), held);
});

test("giving up ownership: today's contract would do it, the next version refuses", () => {
  const t = parseSentence("Give up ownership", { ...ctx, today: true }), n = parseSentence("Give up ownership", ctx);
  assert.equal(t.action.fn, "renounceOwnership"); assert.match(t.plain, /Nobody owns it afterwards/); assert.equal(t.warn, "This can't be undone.");
  assert.match(n.plain, /The next version refuses this/);
});
