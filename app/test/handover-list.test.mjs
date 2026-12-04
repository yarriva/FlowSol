// I12-3 review, FINDINGS F25: the next version's handover list skips the owner's own token movements.
// Checked on the bytecode (D36). The contract is not changed (standing constraint); the product says what happens.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSandbox } from "../src/engine.js";

const DAY = 86400;
const read = (f) => fs.readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const big = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "string" && /^\d+$/.test(v) ? BigInt(v) : v]));
async function run(version) {
  const opts = version === "v0.2.0" ? { version } : { version, config: big((await import("../../web/app/scenarios.js")).SCENARIOS.find((x) => x.id === "silent").config) };
  const s = await createSandbox(opts); const [maya, sam, noa, avi] = s.accounts, p = s.units.parse;
  const price = (await s.read("getMilestone", [0]))[1];
  const buy = (who, tokens) => s.call("buyCurrentOpenMilestoneTokens", [], { from: who.address, value: (price * p(String(tokens))) / 10n ** 18n });
  const owner = async () => (await s.read("owner")).toLowerCase();
  const handover = async () => { s.advance(181 * DAY); assert.ok((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok); return owner(); };
  return { s, maya, sam, noa, avi, p, buy, owner, handover };
}
for (const version of ["v0.2.0", "configurable", "v0.2-committed"]) {
  test(`${version}: tokens the owner received while running the project don't count until they move`, async () => {
    const { s, maya, sam, noa, buy, handover } = await run(version);
    assert.ok((await buy(sam, 10)).ok && (await buy(noa, 5)).ok);
    assert.ok((await s.call("approveFinishMilestone", [0])).ok); // the unsold tokens go to Maya while she owns it
    assert.ok((await s.read("balanceOf", [maya.address])) > 1000n * 10n ** 18n);
    assert.equal(await handover(), sam.address.toLowerCase(), "Sam, with 10 tokens, not Maya");
    assert.ok((await s.call("transfer", [noa.address, 1n], { from: maya.address })).ok); // one movement puts Maya on the list
    const next = await handover();
    if (version === "v0.2-committed") assert.notEqual(next, maya.address.toLowerCase(), "P-S1 weighs tokens bought, and Maya bought none");
    else assert.equal(next, maya.address.toLowerCase(), "after one movement, Maya wins the next handover");
  });
}
for (const version of ["v0.2.0", "v0.2-committed"]) test(`${version}: an owner who sends all their tokens away keeps their old place on the list${version === "v0.2.0" ? ", and can win a later handover holding none" : "; P-S1 skips Avi, who only received tokens, but a handover later still picks Sam holding none"}`, async () => {
  const { s, maya, sam, noa, avi, buy, handover } = await run(version);
  assert.ok((await buy(sam, 10)).ok && (await buy(noa, 5)).ok);
  assert.equal(await handover(), sam.address.toLowerCase());
  assert.ok((await s.call("transfer", [avi.address, await s.read("balanceOf", [sam.address])], { from: sam.address })).ok);
  if (version === "v0.2-committed") {
    assert.equal(await handover(), noa.address.toLowerCase(), "P-S1: Noa bought hers; Avi only received tokens");
    assert.equal(await handover(), sam.address.toLowerCase(), "P-S1 keeps Sam's old weight too: the list skips the owner's movements in this variant as well");
    assert.equal(await s.read("balanceOf", [sam.address]), 0n); return;
  }
  assert.equal(await handover(), avi.address.toLowerCase());
  assert.equal(await handover(), sam.address.toLowerCase(), "Sam wins again"); assert.equal(await s.read("balanceOf", [sam.address]), 0n);
});

test("the product says what the list does (F25)", () => {
  assert.ok(read("web/app/support.html").includes("A former owner is ranked by the balance recorded before they took over, or not at all, until their tokens move again (FINDINGS F25)."));
  assert.ok(read("web/index.html").includes("The ranking follows transfers, except those made by whoever runs the project, so a former owner can be ranked by an old balance (FINDINGS F25)."));
  assert.ok(read("web/guide-supporters.html").includes("It stops a second wallet that only receives tokens, not one that buys them: the creator gets that money back when closing the milestone (FINDINGS F26)."));
  assert.ok(read("web/guide-supporters.html").includes("so after a handover a former owner can be ranked by an old balance, even after sending every token away (FINDINGS F25). The proposed fix stops a creator from coming back this way, but not a former owner who gave their tokens away."));
});

// I13-2: the "stale" story, replayed on the configurable bytecode the sandbox's projects run
test("story stale: the next handover would give control to Sam, who holds no tokens (F25)", async () => {
  const { SCENARIOS } = await import("../../web/app/scenarios.js"); const sc = SCENARIOS.find((x) => x.id === "stale");
  const s = await createSandbox({ version: "configurable", config: big(sc.config) }); const [, sam, noa, avi] = s.accounts;
  for (const a of sc.actions) {
    if (a.advance) { s.advance(a.advance); continue; }
    const args = (a.args || []).map((x) => (x && typeof x === "object" && "$big" in x ? BigInt(x.$big) : x));
    assert.ok((await s.call(a.fn, args, { from: s.accounts[a.from || 0].address, value: a.value ? BigInt(a.value) : 0n })).ok, a.label);
  }
  assert.equal((await s.read("owner")).toLowerCase(), avi.address.toLowerCase());
  assert.equal(await s.read("balanceOf", [sam.address]), 0n);
  assert.ok((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok);
  assert.equal((await s.read("owner")).toLowerCase(), sam.address.toLowerCase(), "Sam, with no tokens, not Noa with 40");
  assert.ok((await s.read("balanceOf", [noa.address])) > 0n);
});
