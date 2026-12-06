// I5-1: the same story on the live 0.1.68 bytecode and the next version. The page's claims rest on these results.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import { STORIES, play, differences } from "../../web/app/compare.js";

const run = async (id) => { const st = STORIES.find((s) => s.id === id); const a = await play(createSandbox, "0.1.68", st), b = await play(createSandbox, "v0.2.0", st); return { a, b, d: differences(a, b) }; };

test("money: today the money stays in the contract, next the creator collects it", async () => {
  const { a, b, d } = await run("money");
  assert.deepEqual(d.slice(0, 2), [[], []]); // buying and closing behave the same
  assert.equal(a.rows[2].missing, true);
  assert.equal(a.rows[2].after.held, "27.2");
  assert.equal(b.rows[2].ok, true);
  assert.equal(b.rows[2].after.held, "0");
});

test("silent: today supporters can't act, next the project passes to the largest holder other than the owner and is paused", async () => {
  const { a, b } = await run("silent");
  assert.equal(a.rows[2].missing, true);
  assert.deepEqual(a.rows[2].after, { held: "32.64", owner: "Maya", status: "Active", extra: {} });
  assert.equal(b.rows[2].ok, true, b.rows[2].error);
  assert.deepEqual(b.rows[2].after, { held: "32.64", owner: "Sam", status: "Paused", extra: {} });
  // the creator returns: today her own action hands over control and still goes through; next, she is refused
  assert.equal(a.rows[3].ok, true, a.rows[3].error);
  assert.deepEqual(a.rows[3].after, { held: "32.64", owner: "Sam", status: "Paused", extra: {} });
  assert.equal(b.rows[3].ok, false);
  assert.match(b.rows[3].error, /^OwnableUnauthorizedAccount/);
});

test("silent, today: the returning creator's close completes and she receives the unsold tokens", async () => {
  const s = await createSandbox({ version: "0.1.68" }); const [maya, sam] = s.accounts;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: s.units.parse("27.2") });
  s.advance(181 * 86400);
  const r = await s.call("approveFinishMilestone", [0]);
  assert.ok(r.ok, r.error);
  assert.ok(r.logs.some((l) => l.name === "OwnershipTransferredToInvestor"));
  assert.equal((await s.read("getMilestone", [0]))[5], 2n); // Completed
  assert.equal(await s.read("balanceOf", [maya.address]), s.units.parse("89990"));
});

test("end: today a project can't be completed, next the creator completes it", async () => {
  const { a, b } = await run("end");
  assert.equal(a.rows[2].missing, true);
  assert.equal(a.rows[2].after.status, "Active");
  assert.equal(b.rows[2].after.status, "Completed");
});

test("paused: today the returning creator's action runs and purchases are taken while paused; next, neither", async () => {
  const { a, b } = await run("paused");
  assert.equal(a.rows[1].after.extra.Milestones, "2");
  assert.equal(b.rows[1].ok, true); // the call is accepted, but only the handover runs (F24 fix)
  assert.equal(b.rows[1].after.extra.Milestones, "1");
  assert.deepEqual([a.rows[1].after.owner, a.rows[1].after.status, b.rows[1].after.owner, b.rows[1].after.status], ["Sam", "Paused", "Sam", "Paused"]);
  assert.equal(a.rows[2].ok, true);
  assert.equal(a.rows[2].after.held, "32.64");
  assert.equal(b.rows[2].error, "Project is not active");
});

test("sold: today control goes to the supporter who sold out; next, to the largest holder", async () => {
  const { a, b } = await run("sold");
  assert.deepEqual(a.rows[2].after.extra, { "Sam's tokens": "0", "Avi's tokens": "10" });
  assert.equal(a.rows[3].missing, true);
  assert.equal(a.rows[4].after.owner, "Sam");
  assert.equal(b.rows[3].after.owner, "Avi");
  assert.match(b.rows[4].error, /^OwnableUnauthorizedAccount/);
});

// I8-1: the open decision D29, the next version (configurable build, live settings) next to P-S1
import { PAIRS, LIVE_SETTINGS } from "../../web/app/compare.js";
const fix = async (id) => { const st = STORIES.find((s) => s.id === id); const [a, b] = await Promise.all(PAIRS.fix.map((v) => play(createSandbox, v.id, st))); return { a, b }; };
const last = (r) => r.rows[r.rows.length - 1];

test("P-S1: the creator's second wallet wins in 0.2.0, the backer with the fix", async () => {
  const { a, b } = await fix("wallet"); assert.equal(last(a).after.owner, "Omer"); assert.equal(last(b).after.owner, "Sam");
});
test("P-S1: a last-moment buyer wins in 0.2.0, the earlier backer with the fix", async () => {
  const { a, b } = await fix("lastminute"); assert.equal(last(a).after.owner, "Avi"); assert.equal(last(b).after.owner, "Sam");
});
test("P-S1 trade-off: a buyer from another holder wins in 0.2.0, gets no weight with the fix", async () => {
  const { a, b } = await fix("market"); assert.equal(last(a).after.owner, "Avi"); assert.equal(last(b).after.owner, "Noa");
  assert.deepEqual(last(b).after.extra, { "Avi's tokens": "10", "Noa's tokens": "2" });
});
test("P-S1 residual: a purchase on day 179 counts in both", async () => {
  const { a, b } = await fix("justbefore"); assert.equal(last(a).after.owner, "Avi"); assert.equal(last(b).after.owner, "Avi");
});
// I13-3: FINDINGS F25 in the D29 material
test("F25 (b): the creator gets back on the list with one token and wins in 0.2.0; with the fix, Noa", async () => {
  const { a, b } = await fix("formerowner");
  assert.equal(a.rows[3].after.owner, "Sam"); assert.equal(b.rows[3].after.owner, "Sam");
  assert.equal(last(a).after.owner, "Maya"); assert.equal(last(b).after.owner, "Noa");
});
test("F26: the creator's second wallet that buys wins in both, and the creator's side ends 27.2 coins up", async () => {
  const { a, b } = await fix("puppetbuys");
  for (const r of [a, b]) { assert.ok(r.rows.every((x) => x.ok)); assert.equal(last(r).after.owner, "Omer"); assert.deepEqual(last(r).after.extra, { "Maya's and Omer's coins, change": "+27.2" }); }
  const page = (await import("node:fs")).readFileSync(new URL("../../web/app/compare.html", import.meta.url), "utf8");
  assert.ok(page.includes("so together they end 27.2 coins up, Sam's money, apart from network fees, which the sandbox doesn't charge. The proposed fix stops a second wallet that only receives tokens, not one that buys them."));
});
test("capture (F27): in 0.2.0 the late buyer collects and ends 27.2 up; with the fix the earlier supporter collects", async () => {
  const { a, b } = await fix("capture");
  const tail = (r) => r.rows.slice(3).map((x) => x.ok);
  assert.equal(a.rows[2].after.owner, "Avi"); assert.deepEqual(tail(a), [true, true, true, false, false, false]);
  assert.deepEqual(last(a).after.extra, { "Avi's coins, change": "+27.2", "Sam's coins, change": "-27.2" });
  assert.equal(b.rows[2].after.owner, "Sam"); assert.deepEqual(tail(b), [false, false, false, true, true, true]);
  assert.deepEqual(last(b).after.extra, { "Avi's coins, change": "-50", "Sam's coins, change": "+50" });
  for (const r of [a, b]) assert.equal(last(r).after.held, "0");
  const page = (await import("node:fs")).readFileSync(new URL("../../web/app/compare.html", import.meta.url), "utf8");
  assert.ok(page.includes("so he ends 27.2 coins up. With the proposed fix Avi's purchase after the deadline carries no weight, so Sam receives control and collects Avi's 50 too"));
});
test("F25 summaries on the comparison page match the runs", async () => {
  const page = (await import("node:fs")).readFileSync(new URL("../../web/app/compare.html", import.meta.url), "utf8");
  for (const t of ["One token sent puts her on the list with her whole balance: in 0.2.0 she wins the next handover. With the proposed fix she carries no weight, because she bought none of her tokens, and control goes to Noa.",
    "At the next handover both versions give control back to Sam, who holds no tokens: the fix's list skips the owner's movements too, and Sam had bought his 10 tokens."]) assert.ok(page.includes(t), t);
});
test("F25 (c): an owner who gave every token away wins a later handover in both, holding none", async () => {
  const { a, b } = await fix("staleowner");
  assert.equal(a.rows[4].after.owner, "Avi"); assert.equal(b.rows[4].after.owner, "Noa");
  for (const r of [a, b]) { assert.equal(last(r).after.owner, "Sam"); assert.deepEqual(last(r).after.extra, { "Sam's tokens": "0" }); }
});
test("P-S1 cost: a first purchase costs about 15% more in fees than in 0.2.0", async () => {
  const gas = async (v) => { const s = await createSandbox({ version: v, config: v === "v0.2.0" ? undefined : LIVE_SETTINGS }); const r = await s.call("buyCurrentOpenMilestoneTokens", [], { from: s.accounts[1].address, value: s.units.parse("27.2") }); return Number(r.gas) + 21000 + 64; };
  const ratio = (await gas("v0.2-committed")) / (await gas("v0.2.0"));
  assert.ok(ratio > 1.1 && ratio < 1.2, "ratio " + ratio);
});

// I8-2: the open question FINDINGS T1, one contract and two timelines
test("T1: released money goes to whoever owns the project when it's collected", async () => {
  const st = STORIES.find((s) => s.id === "released");
  const [a, b] = await Promise.all(PAIRS.timing.map((v) => play(createSandbox, v.id, st, v.side)));
  assert.equal(a.rows[2].ok, true); assert.equal(b.rows[2].skipped, true);
  assert.deepEqual([a.rows[3].after.owner, b.rows[3].after.owner], ["Sam", "Sam"]);
  assert.equal(a.rows[4].error, "No released funds");
  assert.deepEqual(a.rows[4].after.extra, { "Maya's coins": "10027.2", "Sam's coins": "9972.8" });
  assert.equal(b.rows[4].ok, true);
  assert.deepEqual(b.rows[4].after.extra, { "Maya's coins": "10000", "Sam's coins": "10000" });
});
