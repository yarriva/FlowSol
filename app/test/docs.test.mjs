// Canonical documents: decision numbers are unique (a collision was found and fixed in cycle 60).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("every decision number in DECISIONS.md is used once", () => {
  const s = fs.readFileSync(new URL("../../docs/project/DECISIONS.md", import.meta.url), "utf8");
  const ids = [...s.matchAll(/^(?:## |\| )(D\d+[a-z]?)\b/gm)].map((m) => m[1]);
  const dup = ids.filter((d, i) => ids.indexOf(d) !== i);
  assert.ok(ids.length > 30, "found " + ids.length);
  assert.deepEqual(dup, []);
});

test("every page in the browser gates is listed in ARTIFACTS.md (G-INDEX)", () => {
  const gate = fs.readFileSync(new URL("./a11y-browser.cjs", import.meta.url), "utf8");
  const pages = [...gate.matchAll(/const (SITE|APP) = \[([^\]]*)\]/g)].flatMap((m) => (m[2].match(/"[^"]+"/g) || []).map((x) => x.slice(1, -1)));
  const idx = fs.readFileSync(new URL("../../docs/project/ARTIFACTS.md", import.meta.url), "utf8");
  assert.ok(pages.length >= 13);
  const missing = pages.filter((p) => !idx.includes("web/" + p) && !(p === "index.html" && idx.includes("`web/index.html`")));
  assert.deepEqual(missing, [], "pages missing from ARTIFACTS.md");
});

test("the newest whole review is listed in ARTIFACTS.md (found stale in cycle 66)", () => {
  const n = Math.max(...fs.readdirSync(new URL("../../docs/product/", import.meta.url)).map((f) => (f.match(/^REVIEW_I(\d+)\.md$/) || [])[1]).filter(Boolean).map(Number));
  const a = fs.readFileSync(new URL("../../docs/project/ARTIFACTS.md", import.meta.url), "utf8");
  assert.ok(a.includes(`REVIEW_I${n}.md`), `REVIEW_I${n}.md is not in ARTIFACTS.md`);
});
