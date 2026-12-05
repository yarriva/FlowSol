// HQ task flowsol-publisher-page-version: the page version in the canonical page's footer equals page_version in state.json.
// Run after `python3 infra/build_site.py` (cycle procedure step 7 builds before the tests).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const site = new URL("../../site/", import.meta.url);
const content = new URL("../../content/", import.meta.url);

test("footer page version equals state.json page_version and content/progress.json", () => {
  const html = readFileSync(new URL("index.html", site), "utf8");
  const state = JSON.parse(readFileSync(new URL("state.json", site), "utf8"));
  const progress = JSON.parse(readFileSync(new URL("progress.json", content), "utf8"));
  const m = html.match(/<p class="fine" id="page-version">Page v(\d+\.\d+\.\d+)<\/p>/);
  assert.ok(m, "footer shows Page vX.Y.Z");
  assert.equal(m[1], state.page_version);
  assert.equal(state.page_version, progress.page_version);
});
