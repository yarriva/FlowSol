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

// I23-2 (D58): a changed web/ under an unchanged page_version is refused; raising the version records the change.
import { execFileSync } from "node:child_process";
const py = (code) => execFileSync("python3", ["-I", "-c", `import sys,json,tempfile,pathlib; sys.path.insert(0, ${JSON.stringify(new URL("../../infra", import.meta.url).pathname)}); import build_site as b\n${code}`]).toString().trim();

test("the guard: same web/ passes; changed web/ with the same version fails; a raised version records the new fingerprint", () => {
  const out = py(`d=pathlib.Path(tempfile.mkdtemp()); (d/"index.html").write_text("a")
fp=b.web_fingerprint(d); prog={"page_version":"1.0.0","page_fingerprint":{"version":"1.0.0","sha256":fp}}
r1=b.check_page_version(prog, fp)[0]
(d/"index.html").write_text("b"); fp2=b.web_fingerprint(d)
r2=b.check_page_version(prog, fp2)[0]
prog["page_version"]="1.0.1"; r3=b.check_page_version(prog, fp2)[0]
print(json.dumps([r1, r2, r3, fp!=fp2, prog["page_fingerprint"]=={"version":"1.0.1","sha256":fp2}]))`);
  assert.deepEqual(JSON.parse(out), [true, false, true, true, true]);
});

test("the committed web/ matches the fingerprint recorded with the current page_version", () => {
  const progress = JSON.parse(readFileSync(new URL("progress.json", content), "utf8"));
  const fp = py(`print(b.web_fingerprint(b.WEB))`);
  assert.equal(progress.page_fingerprint.sha256, fp, "web/ changed without raising page_version and rebuilding");
  assert.equal(progress.page_fingerprint.version, progress.page_version);
});

test("the guard (I23-3): a lower version is refused; a version raised but not yet committed covers more edits", () => {
  const out = py(`p={"page_version":"1.0.0","page_fingerprint":{"version":"1.2.0","sha256":"x"}}
lower=b.check_page_version(p,"y","1.2.0")[0]
q={"page_version":"1.0.1","page_fingerprint":{"version":"1.0.1","sha256":"a"}}
again=b.check_page_version(q,"b","1.0.0")[0]
r={"page_version":"1.0.1","page_fingerprint":{"version":"1.0.1","sha256":"a"}}
committed=b.check_page_version(r,"b","1.0.1")[0]
print(json.dumps([lower, again, committed]))`);
  assert.deepEqual(JSON.parse(out), [false, true, false]);
});
