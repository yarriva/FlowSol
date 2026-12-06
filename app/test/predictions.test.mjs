// I20-1: every app sentence that says what the contract would or will do, with its source. The extractor finds
// sentences with would / will / won't / for good / can no longer / can never / refuse(s|d) inside string literals
// and markup of the app files; each must match a SOURCES entry (the first that matches is used), so a new predictive sentence fails this
// test until someone says where it comes from. Writes docs/product/PREDICTIONS.md with UPDATE_PREDICTIONS=1.
// Limit: sentences that predict without these words (e.g. "can ask in N days") are not found; see the doc.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const ROOT = new URL("../../", import.meta.url), FILE = new URL("docs/product/PREDICTIONS.md", ROOT);
const FILES = ["web/app/console.html", "web/app/support.html", "web/app/session.js", "web/app/safeguard.html", "web/app/safeguard.js", "web/app/compare.html", "web/app/compare.js", "web/app/play.html", "web/app/why.js", "web/app/check.html", "web/app/say.js", "web/app/scenarios.js",
  /* I22-1: the pages a first-time reader starts from */ "web/index.html", "web/guide-creators.html", "web/guide-supporters.html", "web/guide-deploy.html", "web/kit.html", "web/tool-amounts.html"];
const PRED = /\b(would|will|won't|for good|can no longer|can never|refuses?|refused)\b|\b(can|can't|cannot) (now |still |only |then )?(ask|hand|buy|close|add|collect|take|trigger|be (handed|closed|added|reopened|collected))\b|\bin \$\{[^}]+\} days?\b|\b(goes|go|passes|pass|passed) to\b|\bhands? (control|the project|ownership)\b/i; /* I20-2: also "can ask", "can't hand", "in ${n} days" */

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
  ["say.js", "so the contract should refuse this.", T, "non-owner.test.mjs (every owner action, by a supporter, on every version)"],
  ["say.js", "No milestone is open right now, so the contract will refuse this.", T, "ACTION_MATRIX (buying with no open milestone: refused)"],
  ["say.js", "gives the project up for good.", T, "ACTION_MATRIX (today, ownership given up)"],
  ["say.js", "no milestone can be added, opened, paused or closed again, and the handover can never happen.", T, "ACTION_MATRIX (today, ownership given up)"],
  ["say.js", "The next version refuses this, to protect supporters.", T, "ACTION_MATRIX (next, give up ownership: refused)"],
  ["scenarios.js", "a milestone that can never close", T, "today-claims.test.mjs (story F19)"],
  ["scenarios.js", "closing it is refused, because the contract can't hand over tokens it doesn't have", T, "today-claims.test.mjs (story F19)"],
  ["scenarios.js", "The contract refuses, and the console explains why.", T, "e2e (oversized: refused)"],
  ["scenarios.js", "see whom the next handover would pick", C, "previewHandover (in the supporter app)"],
  // I20-2: found by the wider finder ("can ask", "can't hand", "in ${n} days")
  ["console.html", "Supporters can still buy into an open milestone, and nobody can close it.", T, "ACTION_MATRIX (today, ownership given up: buying works; no owner to act)"],
  ["console.html", "so no milestone can be added or closed.", T, "ACTION_MATRIX (today, after a handover: add and close refused)"],
  ["console.html", "so nobody can buy and no milestone can be closed.", T, "ACTION_MATRIX (next, after a handover: buying and closing refused)"],
  ["console.html", "You can't take it back.", T, "non-owner.test.mjs (transferOwnership by anyone but the owner is refused)"],
  ["console.html", "A closed milestone can't be reopened.", T, "ACTION_MATRIX (milestone closed: opening refused)"],
  ["console.html", "can't be closed or reopened, and nobody can collect", T, "project-end.test.mjs (F30)"],
  ["console.html", "so supporters can ask for the handover now.", C, "previewHandover (shown only if a request would hand control over)"],
  ["console.html", "You can still collect money that was released.", T, "ACTION_MATRIX (next, completed: collecting works)"],
  ["support.html", "supporters can't trigger it: it happens only when the owner comes back", T, "ACTION_MATRIX (today: no request; owner's add or close hands over); owner-silence.test.mjs"],
  ["support.html", "so any supporter can hand control over now.", C, "previewHandover (otherwise the refusal is shown)"],
  ["support.html", "any supporter can hand control over.", C, "previewHandover (otherwise the refusal is shown)"],
  ["support.html", "Any supporter can now hand control over.", C, "previewHandover (otherwise the refusal is shown)"],
  ["support.html", "any supporter can ask for the handover.", C, "previewHandover (otherwise the refusal is shown)"],
  ["support.html", "In today's contract supporters can't hand control over.", T, "ACTION_MATRIX (today: no request)"],
  ["support.html", "any supporter can ask the contract to hand control to the holder it picks", C, "previewHandover (the pick shown below it)"],
  ["support.html", "so a later purchase can't buy control at that handover.", T, "safeguard-table.test.mjs (asking promptly); ask-claims.test.mjs"],
  ["support.html", "Anyone can ask, even someone who holds no tokens.", T, "ask-claims.test.mjs"],
  ["session.js", "Only the open milestone can be closed.", "past", "explains a refusal that happened"],
  ["session.js", "Can only close the currently active milestone", "past", "the contract's own refusal text"],
  ["session.js", "A closed milestone can't be reopened.", "past", "explains a refusal that happened"],
  ["safeguard.html", "in the next version a supporter can ask for it", T, "safeguard-table.test.mjs; ask-claims.test.mjs"],
  ["safeguard.html", "A paused project can't be handed over on today's contract at all", T, "ACTION_MATRIX (today, after a handover: add and close refused); safeguard-table.test.mjs"],
  ["safeguard.html", "Can take out", T, "safeguard-table.test.mjs (MONEY)"],
  ["why.js", "Can only close the currently active milestone", "past", "the contract's own refusal text"],
  ["say.js", "In today's contract (0.1.68) supporters can't hand control over.", T, "ACTION_MATRIX (today: no request)"],
  /* I22-1: handover phrasings, and the product page and guides */
  ["compare.html", "If she waits and control passes to Sam, Sam collects them", T, "compare.test.mjs (T1: released money goes to whoever owns the project)"],
  ["compare.html", "tokens received by transfer carry no weight, so control goes to Sam", T, "compare.test.mjs (P-S1: the creator's second wallet)"],
  ["compare.html", "purchases made after the creator passed the deadline carry no weight, so control goes to Sam", T, "compare.test.mjs (P-S1: a last-moment buyer)"],
  ["compare.html", "tokens bought from another holder carry no weight and Sam sold his, so control goes to Noa", T, "compare.test.mjs (P-S1 trade-off)"],
  ["compare.html", "When Maya comes back, control goes to Sam, who no longer holds a single token.", T, "compare.test.mjs (sold)"],
  ["compare.html", "because she bought none of her tokens, and control goes to Noa.", T, "compare.test.mjs (F25 (b))"],
  ["compare.js", "asks the contract to hand the project to a supporter", "other", "a step label; the page shows the run's result"],
  ["safeguard.js", "asks the contract to hand the project to a supporter", "other", "a step label; the table shows the run's result"],
  ["console.html", "Hand the project to someone", "other", "a button label"],
  ["console.html", "Hand the project to ${who}?", "other", "a dialog title"],
  ["console.html", "Not added if you press it:", C, "previewAct"],
  ["console.html", "hand control to ${h.pick}.", C, "previewHandover"],
  ["safeguard.html", "These are the cases we know where it can go to someone else.", T, "safeguard-table.test.mjs"],
  ["say.js", "Its unsold tokens go to the owner.", T, "compare.test.mjs (silent, today: she receives the unsold tokens); handover-list.test.mjs"],
  ["say.js", "asks the contract to hand control to the holder it picks from its list", T, "handover-list.test.mjs; ask-claims.test.mjs"],
  ["scenarios.js", "Control goes to Sam, who holds nothing (F3).", T, "today-claims.test.mjs (today-sold)"],
  ["scenarios.js", "That hands control to Sam and pauses the project", T, "today-claims.test.mjs (today-paused)"],
  ["scenarios.js", "A supporter hands control to the largest holder other than the creator.", T, "story-heirs.test.mjs (silent)"],
  ["scenarios.js", "then goes silent too, and control passes to Avi.", T, "handover-list.test.mjs (stale)"],
  ["session.js", "so control passed to ${r.handedTo} instead", "past", "reports a handover that happened"],
  ["why.js", "Control passed to ${esc(nameOf(a[0]))}", "past", "reports a handover that happened"],
  ["why.js", "this action first hands control to the largest holder other than the owner, and then stops", T, "owner-silence.test.mjs (F29); owner-clock.test.mjs (the owner is left out); story-heirs.test.mjs (silent: the creator holds more and is left out)"],
  ["support.html", "Go to the safeguard", "other", "a link label"],
  ["support.html", "Every known case where control can go to someone else, on three contracts", T, "safeguard-table.test.mjs"],
  ["support.html", ">Hand control over</button>", "other", "a button label"],
  ["support.html", "If someone hands control over now,", C, "previewHandover"],
  ["support.html", "Control goes to the holder the contract picks from its list, named in the safeguard box, and buying pauses", T, "ask-claims.test.mjs"],
  ["guide-creators.html", "whatever is still in the contract at a handover goes to the new owner.", T, "compare.test.mjs (T1)"],
  ["guide-creators.html", "From then on no milestone can be reopened.", T, "ACTION_MATRIX (next, completed: open refused)"],
  ["guide-creators.html", "the total can never grow later.", T, "guide-claims.test.mjs"],
  ["guide-creators.html", "All the tokens your project will ever have", T, "guide-claims.test.mjs (the total can never grow)"],
  ["guide-deploy.html", "A network directory such as Chainlist can add it to MetaMask", "other", "about a wallet tool, not the contract"],
  ["guide-supporters.html", "Control goes to the largest holder other than the creator", T, "ask-claims.test.mjs; owner-clock.test.mjs (the owner is left out); story-heirs.test.mjs (silent: the creator holds more and is left out)"],
  ["guide-supporters.html", "after that nobody can ask for the handover (FINDINGS F32).", T, "project-end.test.mjs (F32)"],
  ["guide-supporters.html", "its coins stay locked for good (FINDINGS F30).", T, "project-end.test.mjs (F30)"],
  ["guide-supporters.html", "Control can go to someone who sent all their tokens away", T, "today-claims.test.mjs (today-sold); compare.test.mjs (F25 (c))"],
  ["guide-supporters.html", "A milestone that can never be closed", T, "today-claims.test.mjs (F19)"],
  ["index.html", "After 180 days of inactivity, anyone can hand control to the largest holder other than the creator, who can then close the open milestone and collect its money", T, "owner-clock.test.mjs (181 silent days, then handed over; the owner is left out); story-heirs.test.mjs (silent); templates/v0.2-committed triggerInactivityTakeover has no caller check; e2e-playground newOwner (close it to release; released to you)"],
  ["index.html", "any supporter can hand control to the largest holder other than the creator (next version).", T, "ask-claims.test.mjs; owner-clock.test.mjs (the owner is left out); story-heirs.test.mjs (silent: the creator holds more and is left out)"],
  ["index.html", "anyone can hand ownership to the largest current holder other than the owner.", T, "ask-claims.test.mjs; owner-clock.test.mjs (the owner is left out); story-heirs.test.mjs (silent: the creator holds more and is left out)"],
  ["index.html", "Purchases go to the earliest.", T, "guide-claims.test.mjs (the earliest milestone)"],
  ["index.html", "The deployed contract will not be changed.", "other", "a commitment of the project, not contract behaviour"],
  ["index.html", "The full supply is minted to the contract at deployment and can never grow.", T, "guide-claims.test.mjs (the total can never grow)"],
  ["index.html", "Releasing raised funds to the creator · marking the project completed · an inactivity safeguard supporters can trigger", T, "ACTION_MATRIX (today: no collect, no completion, no request)"],
  ["index.html", "money released and not yet withdrawn goes to the new owner too.", T, "compare.test.mjs (T1)"],
  ["index.html", "A creator can move unsold tokens to a second wallet that then wins the handover", T, "safeguard-table.test.mjs; compare.test.mjs (P-S1)"],
  ["console.html", "unless ${who} presses “I'm still active” first.", C, "previewHandover"],
  ["session.js", "No holder other than the owner is on the contract's list, so there is no one to hand control to.", C, "previewHandover (none)"],
  ["safeguard.js", "the creator adding a milestone after 180 days is what hands control to Sam.", T, "safeguard-table.test.mjs"],
  ["compare.html", "The handover happens only when the silent creator comes back and uses the contract", T, "compare.test.mjs (silent, today)"],
  ["compare.html", "In the next version Maya's return also hands the project to Sam, but her own action is not carried out", T, "compare.test.mjs (paused)"],
  ["compare.html", "In 0.2.0 control first goes to Avi, who received Sam's tokens; with the fix Avi carries no weight and it goes to Noa.", T, "compare.test.mjs (F25 (c): Avi in 0.2.0, Noa with the fix)"],
  ["why.js", "this action first hands control to the top supporter on the contract's list and pauses the project, and then carries on", T, "compare.test.mjs (silent, today; paused)"],
  ["scenarios.js", "Today's contract: control goes to someone who sold everything", T, "today-claims.test.mjs (today-sold)"],
  ["scenarios.js", "The close isn't performed: control passes to the largest holder other than the creator, who decides from now on.", T, "story-heirs.test.mjs (latereturn)"],
  ["index.html", "Supporters can't trigger the inactivity safeguard", T, "ACTION_MATRIX (today: no request)"],
  ["guide-creators.html", "the next version lets supporters hand control to the largest holder other than you.", T, "ask-claims.test.mjs; owner-clock.test.mjs (the owner is left out); story-heirs.test.mjs (silent: the creator holds more and is left out)"],
  ["guide-creators.html", "Before you mark it completed or archived,", T, "project-end.test.mjs (F30, F32)"],
  ["guide-supporters.html", "Taking control also pays: the new owner can close the open milestone and collect its money", T, "compare.test.mjs (capture, F27)"],
  ["guide-supporters.html", "In today's live contract supporters can't trigger this.", T, "ACTION_MATRIX (today: no request)"],
  ["guide-deploy.html", "In this version the money raised can't be collected.", T, "compare.test.mjs (money: today the money stays in the contract)"],
  ["tool-amounts.html", "so addMilestone will refuse it.", T, "guide-claims.test.mjs (0.84 refused, 0.85 accepted)"],
  ["kit.html", "What would make you trust it", "other", "a question to a tester"],
  ["tool-amounts.html", "One purchase can buy at most", "other", "a calculator label"],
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
  const out = ["# Predictions in the apps, the product page and the guides (I20-1, I22-1)", "", "Generated by `app/test/predictions.test.mjs`; do not edit by hand.",
    "Every sentence in the app files, the product page and the guides that says what the contract would or will do, found by the words would, will, won't, for good, can no longer, can never, refuse(s/d), \"can (now/still/only/then) ask, hand, buy, close, add, collect, take\" and \"in N days\", and (I22-1) \"goes to\", \"passes to\", \"hands control\", with where it comes from. **copy**: worked out by running the action on a copy of the project when it is shown. **test**: pinned by a bytecode test. **past**: reports something that already happened. **other**: not a claim about the contract. **none**: neither, to be closed (ROADMAP I22-2).",
    "", `Totals: ${rows.length} sentences; copy ${count("copy")}, test ${count("test")}, past ${count("past")}, other ${count("other")}, **none ${count("none")}**.`,
    "", "Limit: a sentence that predicts in other words isn't found by this list; the words were widened once (I20-2), after \"in N days any supporter can ask\" was missed.", "",
    "| Where | Sentence | Source | Evidence |", "|---|---|---|---|",
    ...rows.map((x) => { const [, , src, ev] = classify(x)[0]; return `| ${x.f.replace("web/app/", "").replace("web/", "/")}:${x.n} | ${esc(x.s)} | ${src === "none" ? "**none**" : src} | ${esc(ev)} |`; }), ""].join("\n");
  if (process.env.UPDATE_PREDICTIONS) fs.writeFileSync(FILE, out);
  assert.equal(fs.readFileSync(FILE, "utf8"), out);
});

// I20-3: every test file a source names exists, and so does the action matrix it cites
test("the evidence named for each prediction exists", () => {
  const missing = [];
  for (const [, , src, ev] of SOURCES) {
    for (const m of ev.matchAll(/[\w-]+\.test\.mjs/g)) if (!fs.existsSync(new URL("app/test/" + m[0], ROOT))) missing.push(m[0]);
    if (/ACTION_MATRIX/.test(ev) && !fs.existsSync(new URL("docs/product/ACTION_MATRIX.md", ROOT))) missing.push("ACTION_MATRIX.md");
    if (src === "test" && !/\.test\.mjs|ACTION_MATRIX|e2e/.test(ev)) missing.push("no test named: " + ev);
  }
  assert.deepEqual(missing, []);
});

