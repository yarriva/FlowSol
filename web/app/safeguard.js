// I14-1: one table for supporters. Every known case where control of a project can go to someone other than
// the supporter it is meant for, run on today's contract, the next version and the proposed fix (P-S1).
// No DOM here: the Node test pins the same runs the page shows.
import { STORIES, LIVE_SETTINGS } from "./compare.js";

const DAY = 86400;

export const COLUMNS = [
  { id: "0.1.68", label: "Today: 0.1.68" },
  { id: "configurable", label: "Next: 0.2.0" },
  { id: "v0.2-committed", label: "Proposed fix (P-S1)" },
];

// story: a story in compare.js. meant: who the safeguard is meant to reach in this story.
// concern: names that, if they end up in control, mean control went somewhere it should not.
// link: where a reader can play it. today: what the today column means for this case.
export const CASES = [
  { story: "market", noNet: true, title: "The top supporter passed their tokens to someone else", meant: "Avi holds the most; Noa is the largest who bought from the project", concern: ["Sam"], ref: "FINDINGS F3; D29 trade-off", links: [["compare.html#sold", "today and next"], ["compare.html#market", "next and the fix"]], note: "Avi or Noa: which of them should receive control is the owner's open decision (D29), so neither is marked." },
  { story: "wallet", pair: { label: "Maya and Omer together", who: [0, 5] }, title: "The creator hides tokens in a second wallet", meant: "Sam, the only supporter", concern: ["Maya", "Omer"], ref: "FINDINGS S2", links: [["compare.html#wallet", "next and the fix"]] },
  { story: "puppetbuys", pair: { label: "Maya and Omer together", who: [0, 5] }, title: "The creator's second wallet buys its tokens", meant: "Sam, the only real supporter", concern: ["Maya", "Omer"], ref: "FINDINGS F26", links: [["compare.html#puppetbuys", "next and the fix"]] },
  { story: "lastminute", title: "Someone buys the most after the creator went silent", meant: "Sam, who backed the project", concern: ["Avi"], ref: "FINDINGS S1", links: [["compare.html#lastminute", "next and the fix"]] },
  { story: "justbefore", title: "Someone buys the most just before the deadline", meant: "Sam, who backed the project", concern: ["Avi"], ref: "FINDINGS S1, residual", links: [["compare.html#justbefore", "next and the fix"]] },
  { story: "formerowner", moneyNote: "The money taken out here was released to Maya when she closed the milestone. She hadn't withdrawn it, so whoever is in control can (FINDINGS T1, cycle 56 correction).", title: "The creator gets back on the handover list", meant: "Noa, the largest supporter not in control", concern: ["Maya"], ref: "FINDINGS F25 (b)", todayNote: "On today's contract the project stays paused after the first handover, so there is no second one: Sam keeps control.", links: [["compare.html#formerowner", "next and the fix"]] },
  { story: "staleowner", title: "A former owner who gave every token away", meant: "Noa or Avi, who hold tokens", concern: ["Sam"], ref: "FINDINGS F25 (c)", todayNote: "On today's contract the project stays paused after the first handover, so there is no second one: Sam keeps control of a paused project while holding no tokens.", links: [["compare.html#staleowner", "next and the fix"], ["play.html#stale", "play it yourself"]] },
  // I19-1 (FINDINGS F32, F30): steps of its own; there is no compare story for it
  { story: "endsfirst", title: "The creator comes back after 180 days and ends the project first", meant: "Sam, the only supporter", concern: ["Maya"], ref: "FINDINGS F32, F30", links: [["console.html", "the creator console, with your own project"]],
    moneyNote: "The next version and the fix: the milestone was paused when the project ended, so its 27.2 coins stay in the contract for good. Nobody can release them, not even Maya (FINDINGS F30).",
    todayNote: "Today's contract can't mark a project completed, so the creator's step doesn't happen. Sam's request isn't in today's contract either: here, the creator adding a milestone after 180 days is what hands control to Sam.",
    steps: [
      { who: 1, say: "Sam buys for 27.2 coins", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 0, say: "Maya pauses the milestone", fn: "setMilestoneStatus", args: [0, 1] },
      { wait: 181, who: 0, say: "181 days later, Maya comes back and marks the project completed", fn: "setProjectStatus", args: [2] },
      { who: 1, say: "Sam asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
    ] },
];

const short = (n) => n.replace(/ \(creator\)/, "");

// Plays a story and reports who controls the project at the end and how many tokens they hold.
// Today's contract has no handover request: control moves only when the owner acts after 180 silent days
// (addMilestone or approveFinishMilestone). There, each handover request becomes the owner adding a milestone,
// so the column shows where the same timeline leads on today's contract.
export async function runCase(createSandbox, c, version) {
  const story = STORIES.find((s) => s.id === c.story);
  const s = await createSandbox({ version, config: version === "0.1.68" ? undefined : LIVE_SETTINGS });
  const today = version === "0.1.68", f = s.units.format, steps = [];
  const ownerAddr = async () => String(await s.read("owner")).toLowerCase();
  const coins0 = []; for (const a of s.accounts) coins0.push(await s.balanceOf(a.address));
  for (const st of c.steps || story.steps) {
    if (st.wait) s.advance(st.wait * DAY);
    if (st.fn === "triggerInactivityTakeover" && today) {
      const r = await s.call("addMilestone", [10n ** 18n, (17n * 10n ** 17n) / 2n, "x", "x"], { from: await ownerAddr() });
      steps.push({ say: "The owner adds a milestone (today's contract checks for a handover here)", ok: r.ok, error: r.error });
      continue;
    }
    if (!s.has(st.fn)) { steps.push({ say: st.say, missing: true }); continue; }
    const arg = (x) => (x && typeof x === "object" ? (x.address !== undefined ? s.accounts[x.address].address : s.units.parse(x.tokens ?? x.coins)) : x);
    const r = await s.call(st.fn, (st.args || []).map(arg), { from: s.accounts[st.who].address, value: st.value ? s.units.parse(st.value) : 0n });
    steps.push({ say: st.say, ok: r.ok, error: r.error });
  }
  const owner = await ownerAddr(), acct = s.accounts.find((a) => a.address.toLowerCase() === owner);
  const name = acct ? short(acct.name) : /^0x0+$/.test(owner) ? "Nobody" : owner;
  const tokens = acct ? f(await s.read("balanceOf", [acct.address])) : "0";
  // I15-1: what control is worth. The person in control restarts the project if it is paused, closes the open
  // milestone and withdraws the money it releases (FINDINGS T1, F27). Today's contract has no withdrawal.
  const signed = (d) => (d > 0n ? "+" : d < 0n ? "-" : "") + f(d < 0n ? -d : d);
  let takeOut = "0", net = "0", pairNet;
  if (acct) {
    const i = s.accounts.indexOf(acct), from = { from: acct.address }, before = await s.balanceOf(acct.address);
    await s.call("updateOwnerLastActivity", [], from);
    const n = Number(await s.read("getMilestoneCount"));
    let closed = false;
    for (let k = n - 1; k >= 0 && !closed; k--) closed = (await s.call("approveFinishMilestone", [k], from)).ok;
    // I19-1: a paused milestone can be opened and then closed by whoever is in control
    for (let k = n - 1; k >= 0 && !closed; k--) if (Number((await s.read("getMilestone", [k])).status) === 1 && (await s.call("setMilestoneStatus", [k, 0], from)).ok) closed = (await s.call("approveFinishMilestone", [k], from)).ok;
    if (s.has("withdrawReleasedFunds")) await s.call("withdrawReleasedFunds", [], from);
    const after = await s.balanceOf(acct.address);
    takeOut = f(after - before); net = signed(after - coins0[i]);
  }
  if (c.pair) { let d = 0n; for (const k of c.pair.who) d += (await s.balanceOf(s.accounts[k].address)) - coins0[k]; pairNet = signed(d); }
  return { version, owner: name, tokens, concern: c.concern.includes(name), steps, takeOut, net, pairNet, held: f(await s.balanceOf(s.contract)) };
}

// The summary above the table: per contract, how many cases end with a concern, and whether anything can be taken out.
export function summarize(rows) {
  return COLUMNS.map((col, i) => {
    const cells = rows.map((r) => r.cells[i]), n = cells.filter((x) => x.concern).length;
    return { label: col.label, concerns: n, of: rows.length, paysOut: cells.some((x) => x.takeOut !== "0") };
  });
}

export async function buildTable(createSandbox) {
  const rows = [];
  for (const c of CASES) {
    const cells = [];
    for (const col of COLUMNS) cells.push(await runCase(createSandbox, c, col.id));
    rows.push({ ...c, cells });
  }
  return rows;
}

// I16-1: what a supporter can do. Each action is the same case with the supporter's step added or changed,
// run on the next version and on P-S1 (today's contract has no request for supporters: control moves only when
// the owner acts again). helps: whether the supporter it is meant for ends in control.
const S = (id) => STORIES.find((x) => x.id === id).steps;
const ASK = (who, say, wait) => ({ ...(wait ? { wait } : {}), who, say, fn: "triggerInactivityTakeover" });
export const ACTIONS = [
  { story: "lastminute", who: "Sam", action: "Ask for the handover as soon as 180 days have passed",
    steps: [S("lastminute")[0], ASK(1, "181 days later, Sam asks the contract to hand the project to a supporter", 181), { ...S("lastminute")[1], wait: 0, say: "Avi tries to buy for 50 coins" }, { ...S("lastminute")[2], say: "Avi asks for the handover" }] },
  { story: "justbefore", who: "Sam", action: "Ask for the handover as soon as 180 days have passed",
    steps: [S("justbefore")[0], S("justbefore")[1], ASK(1, "2 days later, Sam asks the contract to hand the project to a supporter", 2)] },
  { story: "justbefore", who: "Sam", action: "Buy more before the deadline, then ask",
    steps: [S("justbefore")[0], S("justbefore")[1], { wait: 1, who: 1, say: "The next day, Sam buys for 50 coins more", fn: "buyCurrentOpenMilestoneTokens", value: "50" }, ASK(1, "1 day later, Sam asks the contract to hand the project to a supporter", 1)] },
  { story: "wallet", who: "Sam", action: "Ask for the handover as soon as 180 days have passed",
    steps: [...S("wallet").slice(0, 3), ASK(1, "181 days later, Sam asks the contract to hand the project to a supporter", 181)] },
  { story: "puppetbuys", who: "Sam", action: "Buy more before the milestone closes",
    steps: [S("puppetbuys")[0], S("puppetbuys")[1], { who: 1, say: "Sam buys for 50 coins more", fn: "buyCurrentOpenMilestoneTokens", value: "50" }, ...S("puppetbuys").slice(2)] },
  { story: "endsfirst", who: "Sam", action: "Ask for the handover as soon as 180 days have passed",
    steps: [...CASES.find((c) => c.story === "endsfirst").steps.slice(0, 2), ASK(1, "181 days later, Sam asks the contract to hand the project to a supporter", 181), { who: 0, say: "Maya comes back and tries to mark the project completed", fn: "setProjectStatus", args: [2] }] },
  { story: "staleowner", who: "Noa", action: "Buy more before the last handover",
    steps: [...S("staleowner").slice(0, 5), { who: 2, say: "Noa tries to buy for 27.2 coins more", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" }, S("staleowner")[5]] },
];

export async function runActions(createSandbox) {
  const out = [];
  for (const a of ACTIONS) {
    const base = CASES.find((c) => c.story === a.story), cells = [];
    for (const v of ["configurable", "v0.2-committed"]) {
      const x = await runCase(createSandbox, { ...base, steps: a.steps }, v), without = await runCase(createSandbox, base, v);
      // needed: without the action, control would not reach this supporter
      cells.push({ ...x, helps: x.owner === a.who, needed: without.owner !== a.who });
    }
    out.push({ ...a, title: base.title, cells });
  }
  return out;
}
