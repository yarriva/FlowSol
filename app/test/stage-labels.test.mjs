// HQ task flowsol-owner-stage-signoff (D56): the five shared stage labels, in text and colour, including the states
// absent from the current data (Pending, In progress, Blocked), rendered by the real build code on test stages.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const root = new URL("../../", import.meta.url).pathname;
const base = { outputs: [], conclusions: [], cycles: 1 };
const cases = [
  [{ ...base, n: 1, name: "a", status: "not started" }, "pending", "Pending", "--todo"],
  [{ ...base, n: 2, name: "b", status: "in progress" }, "progress", "In progress", "--accent-2"],
  [{ ...base, n: 3, name: "c", status: "done (gaps)" }, "awaiting", "Awaiting approval", "--warn"],
  [{ ...base, n: 4, name: "d", status: "done", approval: { decision: "D99", scope: "test scope" } }, "signed", "Signed off", "--ok"],
  [{ ...base, n: 5, name: "e", status: "in progress", blocked: "waits for a key" }, "blocked", "Blocked", "--bad"],
  [{ ...base, n: 6, name: "f", status: "done", approval: { decision: "D98" } }, "awaiting", "Awaiting approval", "--warn"], // a decision without a scope is not a sign-off
];
const render = () => execFileSync("python3", ["-I", "-c", `import sys,json; sys.path.insert(0, ${JSON.stringify(root + "infra")}); import build_site as b; print(b.render_stages(json.load(sys.stdin)))`],
  { input: JSON.stringify({ stages: cases.map((c) => c[0]) }) }).toString();

test("each state renders its label in text, and green appears only with a decision and scope", () => {
  const html = render();
  for (const [s, key, label] of cases) {
    const m = html.match(new RegExp(`id="stage-${s.n}"[\\s\\S]*?<span class="pill pill-(\\w+)" data-label="\\w+">([^<]+)</span>`));
    assert.ok(m, `stage ${s.n} rendered`);
    assert.equal(m[1], key, `stage ${s.n} class`);
    assert.equal(m[2], label, `stage ${s.n} text`);
  }
  assert.match(html, /Signed off by the owner: <strong>D99<\/strong>\. Scope: test scope/);
  assert.match(html, /Blocked: waits for a key/);
  assert.equal((html.match(/pill-signed/g) || []).length, 1);
});

test("each label class has its shared colour: gray, blue, amber, green, red", () => {
  const css = readFileSync(root + "web/assets/style.css", "utf8");
  for (const [, key, , v] of cases) assert.match(css, new RegExp(`\\.pill-${key} \\{ color: var\\(${v}\\); \\}`));
  const val = (v) => css.match(new RegExp(`${v}: (#[0-9a-f]{6})`))[1];
  const hue = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return null;
    const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, d / (1 - Math.abs(mx + mn - 1))]; };
  const [hb] = hue(val("--accent-2")), [ha] = hue(val("--warn")), [hg] = hue(val("--ok")), [hr] = hue(val("--bad")), gray = hue(val("--todo"));
  assert.ok(hb > 190 && hb < 250, "blue"); assert.ok(ha > 25 && ha < 50, "amber"); assert.ok(hg > 100 && hg < 160, "green"); assert.ok(hr < 15 || hr > 345, "red");
  assert.ok(gray === null || gray[1] < 0.2, "gray has little saturation");
});

test("published data: every Signed off stage names its decision and scope", () => {
  const state = JSON.parse(readFileSync(root + "site/state.json", "utf8"));
  for (const s of state.stages) if (s.label === "Signed off") assert.ok(s.approval?.decision && s.approval?.scope, `stage ${s.n}`);
  assert.equal(state.stages.find((s) => s.n === 1).label, "Signed off");
  assert.equal(state.stages.find((s) => s.n === 3).label, "Awaiting approval");
});
