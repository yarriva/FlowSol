// I18-1: every action the apps offer, in every project state, on the bytecode of today's contract and the next
// version. The table in docs/product/ACTION_MATRIX.md is generated from these runs: this test regenerates it and
// fails if the file differs (run with UPDATE_MATRIX=1 to rewrite it).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSandbox } from "../src/engine.js";
import { LIVE_SETTINGS } from "../../web/app/compare.js";

const DAY = 86400, FILE = new URL("../../docs/product/ACTION_MATRIX.md", import.meta.url);
const VERSIONS = [["0.1.68", "Today: 0.1.68"], ["configurable", "Next: 0.2.0"]];
const T = (n) => BigInt(Math.round(n * 1e6)) * 10n ** 12n;

// States: each is a list of steps from a fresh project in which Sam bought for 27.2 and Noa for 5.44.
const STATES = [
  ["active", "Active, first milestone open", async () => {}],
  ["paused", "Milestone paused by the owner", async (s, o) => { await o("setMilestoneStatus", [0, 1]); }],
  ["closed", "First milestone closed, money released", async (s, o) => { await o("approveFinishMilestone", [0]); }],
  ["silent", "Owner inactive for 181 days", async (s) => { s.advance(181 * DAY); }],
  ["handed", "After a handover", async (s, o, today) => { s.advance(181 * DAY); if (today) await o("addMilestone", [T(1), T(1), "x", "x"]); else await s.call("triggerInactivityTakeover", [], { from: s.accounts[2].address }); }],
  ["completed", "First milestone closed, project marked completed", async (s, o) => { await o("approveFinishMilestone", [0]); await o("setProjectStatus", [2]); }],
  ["endpaused", "Marked completed while the milestone was paused", async (s, o) => { await o("setMilestoneStatus", [0, 1]); await o("setProjectStatus", [2]); }],
  ["renounced", "Ownership given up", async (s, o) => { await o("renounceOwnership"); }],
];
// Actions: [label, who ("owner" or an account index), fn, args(s)]
const ACTIONS = [
  ["Add a milestone", "owner", "addMilestone", () => [T(1000), T(1), "Next", "d"]],
  ["Close the open milestone", "owner", "approveFinishMilestone", () => [0]],
  ["Pause the milestone", "owner", "setMilestoneStatus", () => [0, 1]],
  ["Open the milestone", "owner", "setMilestoneStatus", () => [0, 0]],
  ["Collect released money", "owner", "withdrawReleasedFunds", () => []],
  ["Confirm still active", "owner", "updateOwnerLastActivity", () => []],
  ["Mark completed", "owner", "setProjectStatus", () => [2]],
  ["Archive", "owner", "setProjectStatus", () => [3]],
  ["Hand the project to Lea", "owner", "transferOwnership", (s) => [s.accounts[4].address]],
  ["Give up ownership", "owner", "renounceOwnership", () => []],
  ["Supporter buys (Avi, 5.44)", 3, "buyCurrentOpenMilestoneTokens", () => [], "5.44"],
  ["Supporter sends 1 token (Noa to Avi)", 2, "transfer", (s) => [s.accounts[3].address, T(1)]],
  ["Supporter allows Avi to move 1 token (Noa)", 2, "approve", (s) => [s.accounts[3].address, T(1)]],
  ["Avi moves 1 of Sam's tokens to Lea, with Sam's allowance", 3, "transferFrom", (s) => [s.accounts[1].address, s.accounts[4].address, T(1)], null, async (s) => { await s.call("approve", [s.accounts[3].address, T(1)], { from: s.accounts[1].address }); }],
  ["Supporter asks for the handover (Avi)", 3, "triggerInactivityTakeover", () => []],
];

async function fingerprint(s) {
  const n = Number(await s.read("getMilestoneCount")), ms = [];
  for (let i = 0; i < n; i++) ms.push(Number((await s.read("getMilestone", [i])).status));
  const owner = String(await s.read("owner")).toLowerCase();
  const who = s.accounts.find((a) => a.address.toLowerCase() === owner)?.name.replace(/ \(creator\)/, "") || (/^0x0+$/.test(owner) ? "nobody" : owner);
  let rel = "-"; try { rel = s.units.format(await s.read("getReleasedFunds")); } catch {}
  const bal = []; for (const k of [0, 2, 3, 4]) bal.push(await s.read("balanceOf", [s.accounts[k].address]));
  return { ms: ms.join(""), owner: who, status: String(await s.read("getProjectStatus")).split(".")[0], rel, held: s.units.format(await s.balanceOf(s.contract)), bal: bal.join(",") };
}

async function cell(version, state, action) {
  const today = version === "0.1.68", s = await createSandbox({ version, config: today ? undefined : LIVE_SETTINGS });
  const own = async () => String(await s.read("owner"));
  let missing = false;
  const o = async (fn, args = []) => (s.has(fn) ? s.call(fn, args, { from: await own() }) : ((missing = true), { ok: false, error: "missing" }));
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: s.accounts[1].address, value: s.units.parse("27.2") });
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: s.accounts[2].address, value: s.units.parse("5.44") });
  const before0 = await fingerprint(s);
  await state[2](s, o, today);
  const before = await fingerprint(s);
  if (missing) return "state not in this contract";
  if (state[0] !== "active" && JSON.stringify(before) === JSON.stringify(before0) && state[0] !== "silent") return "state not reachable";
  let [, who, fn, args, value] = action;
  if (fn === "setMilestoneStatus" && /^Pause/.test(before.status) && s.has("updateMilestoneStatus")) fn = "updateMilestoneStatus";
  if (!s.has(fn)) return "not in this contract";
  if (action[5]) await action[5](s); /* a supporter's own step before the action, e.g. an allowance */
  const from = who === "owner" ? await own() : s.accounts[who].address;
  if (/^0x0+$/.test(from)) return "no owner to act";
  const r = await s.call(fn, args(s), { from, value: value ? s.units.parse(value) : 0n });
  if (!r.ok) return `refused: ${r.error.replace(/\(0x[0-9a-fA-F]+\)/, "").slice(0, 60)}`;
  const after = await fingerprint(s), d = [];
  if (after.owner !== before.owner) d.push(`control → ${after.owner}`);
  if (after.status !== before.status) d.push(`project ${before.status} → ${after.status}`);
  if (after.ms !== before.ms) d.push(`milestones ${before.ms || "∅"} → ${after.ms}`);
  if (after.rel !== before.rel) d.push(`released ${before.rel} → ${after.rel}`);
  if (after.held !== before.held) d.push(`contract coins ${before.held} → ${after.held}`);
  if (after.bal !== before.bal && !d.length) d.push("tokens moved");
  if (fn === "approve" && !d.length && (await s.read("allowance", [s.accounts[2].address, s.accounts[3].address])) > 0n) d.push("allowance set");
  return d.length ? d.join("; ") : "done, no visible change";
}

async function build() {
  const out = ["# Every action, in every state (I18-1)", "", "Generated by `app/test/action-matrix.test.mjs` from runs on the bytecode; do not edit by hand.",
    "Setup: Sam buys for 27.2 and Noa for 5.44 in the first milestone, then the state is reached. Owner actions are made by whoever owns the project in that state. Pausing and opening use the function the creator console uses: \`updateMilestoneStatus\` while the project is paused, \`setMilestoneStatus\` otherwise. Milestone statuses: 0 open, 1 paused, 2 closed.", ""];
  for (const [v, label] of VERSIONS) {
    out.push(`## ${label}`, "", `| Action | ${STATES.map((x) => x[1]).join(" | ")} |`, `|---|${STATES.map(() => "---").join("|")}|`);
    for (const a of ACTIONS) { const row = []; for (const st of STATES) row.push(await cell(v, st, a)); out.push(`| ${a[0]} | ${row.join(" | ")} |`); }
    out.push("");
  }
  return out.join("\n");
}

test("the action matrix in docs/product matches the bytecode", { timeout: 600000 }, async () => {
  const text = await build();
  if (process.env.UPDATE_MATRIX) fs.writeFileSync(FILE, text);
  assert.equal(fs.readFileSync(FILE, "utf8"), text);
});
