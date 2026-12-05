// I16-3 review: claims about asking for the handover (supporter app "What helps", FINDINGS F28), on the bytecode.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSandbox } from "../src/engine.js";
import { LIVE_SETTINGS } from "../../web/app/compare.js";

const DAY = 86400;
const name = async (s) => { const o = String(await s.read("owner")).toLowerCase(); return s.accounts.find((a) => a.address.toLowerCase() === o)?.name; };
const start = async (v) => { const s = await createSandbox({ version: v, config: LIVE_SETTINGS }); await s.call("buyCurrentOpenMilestoneTokens", [], { from: s.accounts[1].address, value: s.units.parse("27.2") }); return s; };

for (const v of ["configurable", "v0.2-committed"]) {
  test(`${v}: anyone can ask, even a non-holder; control goes to the largest holder and buying pauses`, async () => {
    const s = await start(v); s.advance(181 * DAY);
    assert.equal((await s.call("triggerInactivityTakeover", [], { from: s.accounts[4].address })).ok, true); // Lea holds nothing
    assert.equal(await name(s), "Sam");
    const b = await s.call("buyCurrentOpenMilestoneTokens", [], { from: s.accounts[3].address, value: s.units.parse("50") });
    assert.equal(b.error, "Project is not active");
  });
  test(`${v}: at exactly 180 days the request is refused; one second later it goes through`, async () => {
    const s = await start(v), last = Number(await s.read("getLastOwnerActivityTimestamp"));
    s.advance(last + 180 * DAY - Number(s.time()));
    assert.equal((await s.call("triggerInactivityTakeover", [], { from: s.accounts[1].address })).error, "Owner is not inactive");
    s.advance(1);
    assert.equal((await s.call("triggerInactivityTakeover", [], { from: s.accounts[1].address })).ok, true);
  });
}

test("the supporter app's 'What helps' matches F28: before the deadline holding more counts, after it nothing undoes it", () => {
  const page = fs.readFileSync(new URL("../../web/app/support.html", import.meta.url), "utf8");
  assert.ok(page.includes("After the deadline, nothing a supporter does undoes what was done before it; before the deadline, only holding more does. Anyone can ask, even someone who holds no tokens."));
  assert.ok(!page.includes("Nothing a supporter does undoes what was done before the deadline."));
});
