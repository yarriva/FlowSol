// I11-3 review §3.2: who can end up holding the supply, checked on the bytecode of both contracts (D36).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import fs from "node:fs";
const SUPPORT = fs.readFileSync(new URL("../../web/app/support.html", import.meta.url), "utf8");

const DAY = 86400;
async function takeAll(version) {
  const s = await createSandbox({ version }); const [maya, sam] = s.accounts, p = s.units.parse;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: p("27.2") }); // Sam: 10 tokens
  assert.ok((await s.call("approveFinishMilestone", [0])).ok);
  const rest = version === "0.1.68" ? await s.read("balanceOf", [s.contract]) : await s.read("getUnallocatedTokens");
  for (const [fn, a] of [["addMilestone", [rest, p("1"), "rest", "d"]], ["setMilestoneStatus", [1, 0]], ["approveFinishMilestone", [1]]]) assert.ok((await s.call(fn, a)).ok, fn);
  return { s, maya, sam, p };
}
for (const version of ["0.1.68", "v0.2.0"]) {
  test(`${version}: the creator collects the whole supply but Sam's 10 tokens by closing two milestones without a sale`, async () => {
    const { s, maya, sam, p } = await takeAll(version);
    assert.equal(await s.read("balanceOf", [maya.address]), p("359990"));
    assert.equal(await s.read("balanceOf", [sam.address]), p("10"));
    assert.equal(await s.read("balanceOf", [s.contract]), 0n);
  });
}
test("v0.2.0: holding the supply doesn't keep the creator in control; the owner is excluded from the handover", async () => {
  const { s, sam } = await takeAll("v0.2.0"); s.advance(181 * DAY);
  assert.ok((await s.call("triggerInactivityTakeover", [], { from: sam.address })).ok);
  assert.equal((await s.read("owner")).toLowerCase(), sam.address.toLowerCase());
});

// I12-1: the supporter app's "Where the tokens are" note
test("the holdings note: closing hands unsold tokens to the owner, so the owner's share grows without a sale", async () => {
  assert.ok(SUPPORT.includes("Closing a milestone hands its unsold tokens to the owner, so the owner's share can grow without a single sale."));
  for (const version of ["0.1.68", "v0.2.0"]) {
    const s = await createSandbox({ version }); const [maya] = s.accounts, before = await s.read("balanceOf", [maya.address]);
    assert.ok((await s.call("approveFinishMilestone", [0])).ok); // nothing sold
    assert.equal((await s.read("balanceOf", [maya.address])) - before, s.units.parse("90000"), version);
  }
});

// I12-2: the "grab" story, replayed on the next version's bytecode (the configurable contract the sandbox's projects run)
import { SCENARIOS } from "../../web/app/scenarios.js";
test("story grab: the creator ends with 7,860 of 8,000 tokens without a sale, and the handover still leaves the owner out", async () => {
  const sc = SCENARIOS.find((x) => x.id === "grab");
  const big = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "string" && /^\d+$/.test(v) ? BigInt(v) : v]));
  const s = await createSandbox({ version: "configurable", config: big(sc.config) }); const [maya, sam] = s.accounts, p = s.units.parse;
  for (const a of sc.actions) {
    if (a.advance) { s.advance(a.advance); continue; }
    const args = (a.args || []).map((x) => (x && typeof x === "object" && "$big" in x ? BigInt(x.$big) : x));
    assert.ok((await s.call(a.fn, args, { from: s.accounts[a.from || 0].address, value: a.value ? BigInt(a.value) : 0n })).ok, a.label);
  }
  assert.match(sc.blurb, /7,860 of the 8,000 tokens/);
  assert.equal(await s.read("balanceOf", [maya.address]), p("7860"));
  assert.equal(await s.read("getUnallocatedTokens"), 0n); assert.equal(await s.read("balanceOf", [s.contract]), 0n);
  assert.ok((await s.call("triggerInactivityTakeover", [], { from: sam.address })).ok);
  assert.equal((await s.read("owner")).toLowerCase(), sam.address.toLowerCase(), "Sam, the largest holder after the owner");
});
