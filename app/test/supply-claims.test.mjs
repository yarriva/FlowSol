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
