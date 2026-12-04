// The "Why?" explainer lists each function's checks by their revert reasons. Guard against drift:
// every reason string must exist in the contract source the sandbox runs. (Order is not checked.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RULES, RULES_TODAY } from "../../web/app/why.js";
const src = readFileSync(new URL("../../templates/v0.2-configurable/FlowSol.sol", import.meta.url), "utf8");

test("every check in the explainer matches a revert reason in the contract source", () => {
  for (const [fn, rules] of Object.entries(RULES)) {
    if (["transfer", "approve", "transferFrom", "transferOwnership"].includes(fn)) continue; // OpenZeppelin errors, not in this file
    assert.ok(src.includes(`function ${fn}(`), `${fn} exists`);
    for (const r of rules) {
      if (typeof r.r !== "string") continue;
      const at = src.indexOf(`"${r.r}"`);
      assert.ok(at >= 0, `${fn}: reason "${r.r}" is in the source`);
    }
  }
});

// I10-2: the explainer for today's live contract (0.1.68), against its own source
const today = readFileSync(new URL("../../testing/sources/deployed/FlowToken_0_1_68.sol", import.meta.url), "utf8");
const OZ = ["transfer", "approve", "transferFrom", "transferOwnership", "renounceOwnership"];
test("every check in the 0.1.68 explainer matches a revert reason in the 0.1.68 source", () => {
  for (const [fn, rules] of Object.entries(RULES_TODAY)) {
    assert.ok(today.includes(`function ${fn}(`), `${fn} exists in 0.1.68`);
    if (OZ.includes(fn)) continue;
    for (const r of rules) if (typeof r.r === "string") assert.ok(today.includes(`"${r.r}"`), `${fn}: reason "${r.r}" is in the 0.1.68 source`);
  }
});
test("the 0.1.68 explainer leaves out the checks that 0.1.68 doesn't make", () => {
  const reasons = (fn) => RULES_TODAY[fn].map((x) => x.r).filter((r) => typeof r === "string");
  assert.ok(!reasons("buyCurrentOpenMilestoneTokens").includes("Project is not active")); // F16
  assert.ok(!reasons("addMilestone").includes("Allocation exceeds remaining supply")); // F19
  assert.ok(!reasons("setMilestoneStatus").includes("Another milestone is active")); // F18
  assert.ok(!reasons("updateMilestoneStatus").includes("Project is closed"));
  for (const r of ["Allocation exceeds remaining supply", "Another milestone is active", "Project is closed"]) assert.ok(!today.includes(`"${r}"`), r);
});
test("on the 0.1.68 bytecode, the explainer marks the check that refused, and a handover carries on", async () => {
  const { createSandbox } = await import("../src/engine.js"); const { whyHtml } = await import("../../web/app/why.js");
  const s = await createSandbox({ version: "0.1.68" }); const [, sam] = s.accounts, p = s.units.parse;
  const ctx = { fmt: String, nameOf: (a) => (a.toLowerCase() === sam.address.toLowerCase() ? "Sam" : a), contract: s.contract, rules: RULES_TODAY };
  const why = async (fn, args, opt) => { const r = await s.call(fn, args, opt); return whyHtml({ fn, ok: r.ok, error: r.error, logs: r.ok ? r.logs : [] }, ctx); };
  assert.match(await why("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: 0n }), /✗ You sent some coins/);
  assert.match(await why("setMilestoneStatus", [0, 2]), /✗ The new status is open or paused/);
  assert.match(await why("approveFinishMilestone", [5]), /✗ It's the milestone that is open now/);
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: p("27.2") }); s.advance(181 * 86400);
  const h = await why("addMilestone", [p("10"), p("1"), "x", "y"]);
  assert.match(h, /That happened here:<\/strong> control went to Sam/); assert.match(h, /✓ The price is at or above/); assert.doesNotMatch(h, /not reached/);
});
