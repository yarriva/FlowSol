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
  for (const st of story.steps) {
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
    for (let k = n - 1; k >= 0; k--) if ((await s.call("approveFinishMilestone", [k], from)).ok) break;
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
