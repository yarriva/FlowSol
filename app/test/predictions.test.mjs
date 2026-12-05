// I20-1: every app sentence that says what the contract would or will do, with its source. The extractor finds
// sentences with would / will / won't / for good / can no longer / can never / refuse(s|d) inside string literals
// and markup of the app files; each must match a SOURCES entry (the first that matches is used), so a new predictive sentence fails this
// test until someone says where it comes from. Writes docs/product/PREDICTIONS.md with UPDATE_PREDICTIONS=1.
// Limit: sentences that predict without these words (e.g. "can ask in N days") are not found; see the doc.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const ROOT = new URL("../../", import.meta.url), FILE = new URL("docs/product/PREDICTIONS.md", ROOT);
const FILES = ["web/app/console.html", "web/app/support.html", "web/app/session.js", "web/app/safeguard.html", "web/app/safeguard.js", "web/app/compare.html", "web/app/compare.js", "web/app/play.html", "web/app/why.js", "web/app/check.html", "web/app/say.js", "web/app/scenarios.js"];
const PRED = /\b(would|will|won't|for good|can no longer|can never|refuses?|refused)\b/i;

export function extract() {
  const out = [];
  for (const f of FILES) fs.readFileSync(new URL(f, ROOT), "utf8").split("\n").forEach((line, n) => {
    for (const m of line.matchAll(/"([^"\n]{12,})"|`([^`\n]{12,})`|>([^<>\n]{12,})</g)) {
      const t = m[1] ?? m[2] ?? m[3];
      for (const s of t.split(/(?<=[.!?])\s+/)) if (PRED.test(s) && /[a-z]{3,} [a-z]{3,}/.test(s)) out.push({ f, n: n + 1, s: s.trim().slice(0, 200) });
    }
  });
  return out;
}

// [file, fragment, source, evidence]. Sources: copy = worked out by running the action on a copy of the project
// at the moment it is shown; test = pinned by a bytecode test; past = reports a result that already happened;
// other = not a claim about the contract; none = neither (to be closed in I20-2).
const C = "copy", T = "test";
export const SOURCES = [
  ["console.html", "What will you deliver?", "other", "a form label"],
  ["console.html", "Nobody owns it afterwards: no milestone can be added", T, "ACTION_MATRIX (today, ownership given up: no owner to act; no request in today's contract)"],
  ["console.html", "The next version refuses this.", T, "ACTION_MATRIX (next, give up ownership: refused)"],
  ["console.html", "this would also hand control to ${v.handedTo}", C, "previewAct"],
  ["console.html", "` The contract would refuse this now: ${explain(v.error)}`", C, "previewAct"],
  ["console.html", "Confirming would not ${what}", C, "previewAct; owner-silence.test.mjs"],
  ["console.html", "The contract would refuse this:</strong>", C, "previewAddMilestone"],
  ["console.html", "This would also hand control to ${esc(v.handedTo)}", C, "previewAddMilestone"],
  ["console.html", "purchases would be refused once those run out", T, "today-claims.test.mjs (F19)"],
  ["console.html", "Nobody will own the project.", T, "ACTION_MATRIX (today, ownership given up)"],
  ["console.html", "No milestone can be added, opened, paused or closed again, and the handover to the top supporter can never happen.", T, "ACTION_MATRIX (today, ownership given up)"],
  ["console.html", "Nothing would be collected now.", C, "previewAct"],
  ["console.html", "The contract would refuse this now: ${explain(v.error)}", C, "previewAct (endProject)"],
  ["console.html", "they stay locked in the contract for good (FINDINGS F30)", T, "project-end.test.mjs (F30)"],
  ["console.html", "closing now would hand control over instead", T, "project-end.test.mjs (confirm first, then open and close); owner-silence.test.mjs"],
  ["console.html", "Ending the project stops that for good", T, "project-end.test.mjs (F32)"],
  ["console.html", "the next milestone ${who} adds or closes would", C, "previewHandover(heir)"],
  ["console.html", "any supporter can ask for the handover, which would", C, "previewHandover(heir)"],
  ["console.html", "The first milestone ${who} adds or closes would", C, "previewHandover(heir)"],
  ["support.html", "but the contract would refuse a handover now", C, "previewHandover"],
  ["support.html", "${hv.none.replace(/^No handover would happen now", C, "previewHandover"],
  ["support.html", "The safeguard below says whom the contract would pick.", C, "previewHandover (the box it points to)"],
  ["support.html", "Until someone asks, the owner can still pause the milestone", T, "project-end.test.mjs (pause and end after 181 days; paused by a handover)"],
  ["support.html", "Even after 180 days, the contract would refuse a handover", C, "previewHandover"],
  ["support.html", "refuses any purchase of more than it holds", T, "today-claims.test.mjs (F19)"],
  ["support.html", "Buying is paused, so the contract would refuse a purchase now.", T, "project-end.test.mjs (paused by a handover: purchase refused); ACTION_MATRIX"],
  ["support.html", "so it would refuse this purchase.", T, "today-claims.test.mjs (F19)"],
  ["support.html", "The contract would refuse this now.", C, "previewHandover"],
  ["support.html", "${h.none.replace(/^No handover would happen now", C, "previewHandover"],
  ["support.html", "it works only after 180 days without owner activity, which is", C, "previewHandover"],
  ["support.html", "Control would go to ${h.pick}", C, "previewHandover"],
  ["session.js", "The contract refused this action.", "past", "explains a refusal that happened"],
  ["session.js", "so that action would keep control with them but pause the project", T, "owner-clock.test.mjs (handed to the largest holder)"],
  ["session.js", "so control can no longer be handed over", T, "project-end.test.mjs (Project is closed)"],
  ["session.js", "today's contract can't hand control over", T, "ACTION_MATRIX (today, after a handover: add and close refused; confirming restarts); owner-clock.test.mjs"],
  ["session.js", "No handover would happen now.", C, "previewHandover"],
  ["safeguard.html", "It checks for a handover only when the owner adds or completes a milestone", T, "safeguard-table.test.mjs; owner-silence.test.mjs"],
  ["safeguard.js", "stay in the contract for good", T, "safeguard-table.test.mjs (held 27.2); project-end.test.mjs"],
  ["compare.html", "the returning creator is refused", T, "compare.test.mjs"],
  ["compare.html", "Maya's return is refused", T, "compare.test.mjs"],
  ["why.js", "so the contract refused and nothing changed", "past", "explains a refusal that happened"],
  ["check.html", "Withdrawing before the milestone is closed is refused", C, "the page runs this check in the browser"],
  ["say.js", "so the contract should refuse this.", "none", "a rule, not a run: a non-owner's owner action"],
  ["say.js", "No milestone is open right now, so the contract will refuse this.", T, "ACTION_MATRIX (buying with no open milestone: refused)"],
  ["say.js", "gives the project up for good.", T, "ACTION_MATRIX (today, ownership given up)"],
  ["say.js", "no milestone can be added, opened, paused or closed again, and the handover can never happen.", T, "ACTION_MATRIX (today, ownership given up)"],
  ["say.js", "The next version refuses this, to protect supporters.", T, "ACTION_MATRIX (next, give up ownership: refused)"],
  ["scenarios.js", "a milestone that can never close", T, "today-claims.test.mjs (story F19)"],
  ["scenarios.js", "closing it is refused, because the contract can't hand over tokens it doesn't have", T, "today-claims.test.mjs (story F19)"],
  ["scenarios.js", "The contract refuses, and the console explains why.", T, "e2e (oversized: refused)"],
  ["scenarios.js", "see whom the next handover would pick", C, "previewHandover (in the supporter app)"],
];

// first matching entry wins, so a longer fragment listed earlier takes precedence
const classify = (x) => SOURCES.filter(([f, frag]) => x.f.endsWith(f) && x.s.includes(frag)).slice(0, 1);

test("every predictive sentence in the apps has a stated source", () => {
  const rows = extract(), bad = rows.filter((x) => classify(x).length !== 1);
  assert.deepEqual(bad.map((x) => `${x.f}:${x.n} [${classify(x).length}] ${x.s}`), []);
  const unused = SOURCES.filter((src) => !rows.some((x) => x.f.endsWith(src[0]) && x.s.includes(src[1])));
  assert.deepEqual(unused.map((u) => u[0] + ": " + u[1]), [], "entries that match nothing any more");
  const esc = (t) => t.replace(/\|/g, "\\|");
  const count = (k) => rows.filter((x) => classify(x)[0][2] === k).length;
  const out = ["# Predictions in the apps (I20-1)", "", "Generated by `app/test/predictions.test.mjs`; do not edit by hand.",
    "Every sentence in the app files that says what the contract would or will do, found by the words would, will, won't, for good, can no longer, can never and refuse(s/d), with where it comes from. **copy**: worked out by running the action on a copy of the project when it is shown. **test**: pinned by a bytecode test. **past**: reports something that already happened. **other**: not a claim about the contract. **none**: neither, to be closed (ROADMAP I20-2).",
    "", `Totals: ${rows.length} sentences; copy ${count("copy")}, test ${count("test")}, past ${count("past")}, other ${count("other")}, **none ${count("none")}**.`,
    "", "Limit: a sentence that predicts without these words (for example \"in N days any supporter can ask\") isn't found by this list.", "",
    "| Where | Sentence | Source | Evidence |", "|---|---|---|---|",
    ...rows.map((x) => { const [, , src, ev] = classify(x)[0]; return `| ${x.f.replace("web/app/", "")}:${x.n} | ${esc(x.s)} | ${src === "none" ? "**none**" : src} | ${esc(ev)} |`; }), ""].join("\n");
  if (process.env.UPDATE_PREDICTIONS) fs.writeFileSync(FILE, out);
  assert.equal(fs.readFileSync(FILE, "utf8"), out);
});
