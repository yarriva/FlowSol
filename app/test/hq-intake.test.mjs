// I23-1 (D58): infra/hq_intake.py lists HQ dispatch and task IDs that STATE.md doesn't record, and never
// reports "nothing new" when the brief can't be read. Fixtures use the brief's markup as of 2026-12-06.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), "hq-intake-"));
const task = (id) => `<article id="${id}"><h2>x</h2><dl><dt>Task ID</dt><dd>Task ID <code>${id}</code></dd></dl></article>`;
const brief = (d, ids) => `<main data-dispatch="${d}"><p>On first reading dispatch <code>${d}</code>, write its ID…</p>${ids.map(task).join("")}</main>`;
const state = `# Current state\n\n## HQ dispatches\n| Dispatch | Task ID | Disposition | Notes |\n|---|---|---|---|\n| hq-flowsol-20261204-a | (receipt) | received | |\n| hq-flowsol-20261204-a | flowsol-a | done | |\n\n## Next actions (in order)\n- mentions hq-flowsol-20261210-b and flowsol-b outside the section\n`;
const S = join(dir, "STATE.md"); writeFileSync(S, state);
const run = (page, extra = []) => { const f = join(dir, Math.random().toString(36).slice(2) + ".html"); if (page !== null) writeFileSync(f, page);
  return spawnSync("python3", [root + "infra/hq_intake.py", "--file", f, "--state", S, ...extra], { encoding: "utf8" }); };

test("every ID recorded: exit 0", () => {
  const r = run(brief("hq-flowsol-20261204-a", ["flowsol-a"]));
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
test("a new dispatch and a new task: exit 2 and both listed, even if mentioned outside the section", () => {
  const r = run(brief("hq-flowsol-20261210-b", ["flowsol-a", "flowsol-b"]));
  assert.equal(r.status, 2);
  assert.match(r.stdout, /UNRECORDED dispatch: hq-flowsol-20261210-b/);
  assert.match(r.stdout, /UNRECORDED task: flowsol-b/);
  assert.doesNotMatch(r.stdout, /UNRECORDED task: flowsol-a\b/);
});
test("a brief with no IDs: exit 4, not 'nothing new'", () => {
  assert.equal(run("<main><p>Maintenance</p></main>").status, 4);
});
test("a brief that can't be read: exit 3", () => {
  assert.equal(run(null).status, 3);
});
test("the cycle procedure runs the check", async () => {
  const agents = (await import("node:fs")).readFileSync(root + "AGENTS.md", "utf8");
  assert.match(agents, /python3 infra\/hq_intake\.py/);
});
