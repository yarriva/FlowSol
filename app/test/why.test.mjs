// The "Why?" explainer lists each function's checks by their revert reasons. Guard against drift:
// every reason string must exist in the contract source the sandbox runs. (Order is not checked.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RULES } from "../../web/app/why.js";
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
