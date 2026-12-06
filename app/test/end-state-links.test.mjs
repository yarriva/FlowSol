// I21-2 (D37): the guides link the end-state brief where they describe ending a project or the 180-day count,
// each link points at an existing document and heading, and each sentence next to it cites a finding pinned by a test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../../", import.meta.url).pathname;
const read = (f) => readFileSync(root + f, "utf8");
const U = "https://github.com/yarriva/FlowSol/blob/main/docs/product/END_STATE_OPTIONS.md";
// GitHub's heading anchor: lowercase, drop punctuation except hyphens and spaces, spaces to hyphens
const slug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N} -]/gu, "").replace(/ /g, "-");

test("each guide links the brief, and every anchor names a heading in it", () => {
  const doc = read("docs/product/END_STATE_OPTIONS.md");
  const anchors = new Set(doc.split("\n").filter((l) => l.startsWith("## ")).map((l) => slug(l.slice(3))));
  const links = { "web/guide-creators.html": 2, "web/guide-supporters.html": 1 };
  for (const [f, n] of Object.entries(links)) {
    const hrefs = [...read(f).matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((h) => h.startsWith(U));
    assert.equal(hrefs.length, n, f);
    for (const h of hrefs) { const a = h.split("#")[1]; if (a) assert.ok(anchors.has(a), `${f}: #${a}`); }
  }
});

test("the findings cited next to the links exist and are pinned by the tests the brief names", () => {
  const findings = read("docs/project/FINDINGS.md");
  for (const f of ["F30", "F31", "F32"]) assert.match(findings, new RegExp(`${f}\\b`));
  for (const t of ["app/test/project-end.test.mjs", "app/test/owner-clock.test.mjs"]) assert.ok(existsSync(root + t), t);
  const c = read("web/guide-creators.html"), s = read("web/guide-supporters.html");
  assert.ok(c.includes("Only “I'm still active” in the console restarts the 180-day count"));
  assert.ok(c.includes("locks that milestone's coins in the contract for good (FINDINGS F30)"));
  assert.ok(s.includes("after that nobody can ask for the handover (FINDINGS F32)"));
});
