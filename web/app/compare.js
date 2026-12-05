// Same story, two contracts (I5-1): plays one list of actions on the live 0.1.68 bytecode and on the next
// version (v0.2.0), and reports what each contract did. No DOM here, so Node tests use the same code.
const DAY = 86400;

export const VERSIONS = [
  { id: "0.1.68", label: "Today: 0.1.68", note: "The contract live on Polygon" },
  { id: "v0.2.0", label: "Next: 0.2.0", note: "The next template version" },
];

// who: account index (0 = Maya, the creator). value in coins. wait in days (before the action).
// I8-1: the open owner decision D29 (P-S1). Both sides use the configurable build of 0.2.0 with the live
// project's settings, so the only difference is the proposed fix.
export const PAIRS = {
  today: VERSIONS,
  fix: [
    { id: "configurable", label: "Next: 0.2.0", note: "The next template version, as tested" },
    { id: "v0.2-committed", label: "Proposed fix (P-S1)", note: "Not adopted. Waits for the owner's decision (D29)" },
  ],
  // I8-2: the open question FINDINGS T1. One contract (0.2.0), two timelines that differ in one step.
  timing: [
    { id: "v0.2.0", label: "0.2.0 · Maya collects at once", side: 0 },
    { id: "v0.2.0", label: "0.2.0 · Maya waits", side: 1 },
  ],
};
const W = (n) => BigInt(Math.round(n * 1e6)) * 10n ** 12n;
export const LIVE_SETTINGS = {
  name: "FlowSol", symbol: "FLW", totalSupply: W(360000), minPrice: W(0.85), commitment: "Transparency until version 1.0.0.",
  firstTokens: W(90000), firstPrice: W(2.72), firstTitle: "Contract Launch", firstDescription: "The first milestone.", maxCoinsPerPurchase: W(50),
};

export const STORIES = [
  {
    id: "money",
    title: "A milestone is done. Where does the money go?",
    question: "Sam backs the project. Maya finishes the milestone and tries to collect the money.",
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 0, say: "Maya marks the first milestone as done", fn: "approveFinishMilestone", args: [0] },
      { who: 0, say: "Maya collects the released money", fn: "withdrawReleasedFunds" },
    ],
  },
  {
    id: "silent",
    title: "The creator goes silent. Can supporters act?",
    question: "Sam and Noa back the project. Then Maya disappears for more than 180 days, and later comes back.",
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 2, say: "Noa backs the project with 5.44 coins", fn: "buyCurrentOpenMilestoneTokens", value: "5.44" },
      { wait: 181, who: 2, say: "181 days later, Noa asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
      { who: 0, say: "Maya comes back and marks the first milestone as done", fn: "approveFinishMilestone", args: [0] },
    ],
  },
  {
    id: "paused",
    title: "The project is paused. Can people still pay in?",
    question: "Sam backs the project. Maya disappears for more than 180 days, then comes back and adds a second milestone. Then Lea tries to back the project.",
    watch: [{ label: "Milestones", read: "getMilestoneCount" }],
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { wait: 181, who: 0, say: "181 days later, Maya comes back and adds a second milestone", fn: "addMilestone", args: [{ tokens: "1000" }, { coins: "2.72" }, "Phase 2", "The next part of the work"] },
      { who: 4, say: "Lea backs the project with 5.44 coins", fn: "buyCurrentOpenMilestoneTokens", value: "5.44" },
    ],
  },
  {
    id: "sold",
    title: "The top supporter passed their tokens on. Who takes over?",
    question: "Sam backs the most, Noa backs less. Sam then passes all his tokens to Avi, who never bought from the project. Then Maya disappears for more than 180 days, and later comes back.",
    watch: [{ label: "Sam's tokens", tokensOf: 1 }, { label: "Avi's tokens", tokensOf: 3 }],
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 2, say: "Noa backs the project with 5.44 coins", fn: "buyCurrentOpenMilestoneTokens", value: "5.44" },
      { who: 1, say: "Sam passes all 10 of his tokens to Avi", fn: "transfer", args: [{ address: 3 }, { tokens: "10" }] },
      { wait: 181, who: 2, say: "181 days later, Noa asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
      { who: 0, say: "Maya comes back and marks the first milestone as done", fn: "approveFinishMilestone", args: [0] },
    ],
  },
  {
    id: "end",
    title: "The work is finished. Can the project be closed?",
    question: "Sam backs the project, Maya finishes the milestone and declares the project complete.",
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 0, say: "Maya marks the first milestone as done", fn: "approveFinishMilestone", args: [0] },
      { who: 0, say: "Maya declares the project complete", fn: "setProjectStatus", args: [2] },
    ],
  },  {
    id: "released",
    pair: "timing",
    title: "Open question: who gets released money when control changes hands?",
    question: "Sam backs the project and Maya closes the milestone, which releases its money to her. On the left she collects it at once. On the right she waits. Then she goes silent, Noa asks for the handover after 180 days, and Sam, the new owner, tries to collect.",
    watch: [{ label: "Maya's coins", coinsOf: 0 }, { label: "Sam's coins", coinsOf: 1 }],
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 0, say: "Maya marks the first milestone as done, which releases its 27.2 coins", fn: "approveFinishMilestone", args: [0] },
      { who: 0, only: 0, say: "Maya collects the released money", fn: "withdrawReleasedFunds" },
      { wait: 181, who: 2, say: "181 days later, Noa asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
      { who: 1, say: "Sam, now the owner, collects the released money", fn: "withdrawReleasedFunds" },
    ],
  },
  {
    id: "wallet",
    pair: "fix",
    title: "Proposed fix: the creator hides tokens in a second wallet",
    question: "Sam backs the project. Maya closes the milestone, receives its unsold tokens and passes them to Omer, a second wallet she controls. Then she goes silent, and after 180 days Omer asks for the handover.",
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 0, say: "Maya marks the first milestone as done and receives its 89,990 unsold tokens", fn: "approveFinishMilestone", args: [0] },
      { who: 0, say: "Maya passes the 89,990 tokens to Omer, her second wallet", fn: "transfer", args: [{ address: 5 }, { tokens: "89990" }] },
      { wait: 181, who: 5, say: "181 days later, Omer asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
    ],
  },
  {
    id: "lastminute",
    pair: "fix",
    title: "Proposed fix: someone buys the most at the last moment",
    question: "Sam backs the project. Maya goes silent. After 180 days Avi, who never backed it before, buys more tokens than Sam and at once asks for the handover.",
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins (10 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { wait: 181, who: 3, say: "181 days later, Avi buys for 50 coins (about 18 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "50" },
      { who: 3, say: "Avi asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
    ],
  },
  {
    id: "market",
    pair: "fix",
    title: "Proposed fix, the trade-off: a supporter who bought from another holder",
    question: "Sam and Noa back the project. Sam later sells all 10 of his tokens to Avi, outside the project. Maya goes silent, and after 180 days Noa asks for the handover.",
    watch: [{ label: "Avi's tokens", tokensOf: 3 }, { label: "Noa's tokens", tokensOf: 2 }],
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins (10 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 2, say: "Noa backs the project with 5.44 coins (2 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "5.44" },
      { who: 1, say: "Sam sells his 10 tokens to Avi", fn: "transfer", args: [{ address: 3 }, { tokens: "10" }] },
      { wait: 181, who: 2, say: "181 days later, Noa asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
    ],
  },
  {
    id: "justbefore",
    pair: "fix",
    title: "Proposed fix, the remaining case: a purchase just before the deadline",
    question: "Sam backs the project. Maya goes silent. On day 179, while Maya still counts as active, Avi buys more than Sam. Two days later he asks for the handover.",
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins (10 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { wait: 179, who: 3, say: "179 days later, Avi buys for 50 coins (about 18 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "50" },
      { wait: 2, who: 3, say: "2 days later, Avi asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
    ],
  },
  // I13-4 review: FINDINGS F26. A second wallet that buys, rather than receives, carries full weight in both.
  {
    id: "puppetbuys",
    pair: "fix",
    title: "F26: the creator's second wallet buys its tokens",
    question: "Sam backs the project. Omer, a second wallet Maya controls, buys more than Sam. Maya closes the milestone and collects all the money raised, Omer's coins included. Then she goes silent, and after 180 days Sam asks for the handover.",
    watch: [{ label: "Maya's and Omer's coins, change", pairCoins: [0, 5] }],
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins (10 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 5, say: "Omer, Maya's second wallet, buys for 50 coins (about 18 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "50" },
      { who: 0, say: "Maya marks the first milestone as done", fn: "approveFinishMilestone", args: [0] },
      { who: 0, say: "Maya collects the money raised, 77.2 coins", fn: "withdrawReleasedFunds" },
      { wait: 181, who: 1, say: "181 days later, Sam asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
    ],
  },
  // I15-2: FINDINGS F27. What a last-moment capture is worth: the new owner closes the open milestone and collects.
  {
    id: "capture",
    pair: "fix",
    title: "F27: taking control at the last moment pays",
    question: "Sam backs the project. Maya goes silent. After 180 days Avi buys more than Sam and at once asks for the handover. Then whoever received control restarts the project, closes the milestone and collects the money it raised.",
    watch: [{ label: "Avi's coins, change", coinsChange: 3 }, { label: "Sam's coins, change", coinsChange: 1 }],
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins (10 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { wait: 181, who: 3, say: "181 days later, Avi buys for 50 coins (about 18 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "50" },
      { who: 3, say: "Avi asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
      { who: 3, say: "Avi restarts the project", fn: "updateOwnerLastActivity" },
      { who: 3, say: "Avi marks the milestone as done", fn: "approveFinishMilestone", args: [0] },
      { who: 3, say: "Avi collects the money raised", fn: "withdrawReleasedFunds" },
      { who: 1, say: "Sam restarts the project", fn: "updateOwnerLastActivity" },
      { who: 1, say: "Sam marks the milestone as done", fn: "approveFinishMilestone", args: [0] },
      { who: 1, say: "Sam collects the money raised", fn: "withdrawReleasedFunds" },
    ],
  },
  // I13-3: FINDINGS F25 in the D29 material. The list behind the handover skips movements by whoever runs the project.
  {
    id: "formerowner",
    pair: "fix",
    title: "F25: the creator gets back on the handover list",
    question: "Sam and Noa back the project. Maya closes the milestone and receives its unsold tokens while she runs the project. She goes silent and Sam receives control. Then Maya sends a single token to Noa, Sam goes silent too, and Noa asks for the next handover.",
    watch: [{ label: "Maya's tokens", tokensOf: 0 }],
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins (10 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 2, say: "Noa backs the project with 13.6 coins (5 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "13.6" },
      { who: 0, say: "Maya marks the first milestone as done and receives its 89,985 unsold tokens", fn: "approveFinishMilestone", args: [0] },
      { wait: 181, who: 2, say: "181 days later, Noa asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
      { who: 0, say: "Maya sends a single token to Noa", fn: "transfer", args: [{ address: 2 }, { tokens: "1" }] },
      { wait: 181, who: 2, say: "181 days later, Noa asks for the next handover", fn: "triggerInactivityTakeover" },
    ],
  },
  {
    id: "staleowner",
    pair: "fix",
    title: "F25: an owner who gave every token away",
    question: "Sam and Noa back the project. Maya goes silent and Sam receives control. While he runs it, Sam sends all his tokens to Avi, then goes silent. Control moves on, its next owner goes silent too, and Noa asks for another handover.",
    watch: [{ label: "Sam's tokens", tokensOf: 1 }],
    steps: [
      { who: 1, say: "Sam backs the project with 27.2 coins (10 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "27.2" },
      { who: 2, say: "Noa backs the project with 13.6 coins (5 tokens)", fn: "buyCurrentOpenMilestoneTokens", value: "13.6" },
      { wait: 181, who: 2, say: "181 days later, Noa asks the contract to hand the project to a supporter", fn: "triggerInactivityTakeover" },
      { who: 1, say: "Sam, running the project, sends all 10 of his tokens to Avi", fn: "transfer", args: [{ address: 3 }, { tokens: "10" }] },
      { wait: 181, who: 2, say: "181 days later, Noa asks for the next handover", fn: "triggerInactivityTakeover" },
      { wait: 181, who: 2, say: "181 days later, Noa asks for another handover", fn: "triggerInactivityTakeover" },
    ],
  },
];

async function snapshot(s, watch = []) {
  const f = s.units.format, owner = (await s.read("owner")).toLowerCase();
  const extra = {};
  // pairCoins: two accounts' coins together, as a change from the start; coinsChange: one account's (I15-2)
  for (const w of watch) if (w.pairCoins || w.coinsChange !== undefined) { const who = w.pairCoins || [w.coinsChange]; let sum = 0n; for (const k of who) sum += await s.balanceOf(s.accounts[k].address); s.__bases ??= {}; s.__bases[w.label] ??= sum; const d = sum - s.__bases[w.label]; extra[w.label] = (d > 0n ? "+" : d < 0n ? "-" : "") + f(d < 0n ? -d : d); }
  for (const w of watch) if (w.pairCoins || w.coinsChange !== undefined) continue; else extra[w.label] = w.read ? String(await s.read(w.read)) : w.coinsOf !== undefined ? f(await s.balanceOf(s.accounts[w.coinsOf].address)) : f(await s.read("balanceOf", [s.accounts[w.tokensOf].address]));
  const ownerIdx = s.accounts.findIndex((a) => a.address.toLowerCase() === owner);
  return {
    held: f(await s.balanceOf(s.contract)),
    owner: ownerIdx >= 0 ? s.accounts[ownerIdx].name.replace(/ \(creator\)/, "") : owner,
    status: String(await s.read("getProjectStatus")).split(".")[0].replace(/^Pause$/, "Paused"),
    extra,
  };
}

// Plays one story on one version. Returns { version, start, rows: [{ say, missing, ok, error, after }] }.
// side: in a "timing" pair, a step with only: 0 or 1 runs in that timeline only.
export async function play(createSandbox, version, story, side) {
  const s = await createSandbox({ version, config: version === "configurable" || version === "v0.2-committed" ? LIVE_SETTINGS : undefined });
  const start = await snapshot(s, story.watch), rows = [];
  for (const st of story.steps) {
    if (st.wait) s.advance(st.wait * DAY);
    const row = { say: st.say, fn: st.fn };
    if (st.only !== undefined && st.only !== side) row.skipped = true;
    else if (!s.has(st.fn)) row.missing = true;
    else {
      const arg = (x) => (x && typeof x === "object" ? (x.address !== undefined ? s.accounts[x.address].address : s.units.parse(x.tokens ?? x.coins)) : x);
      const r = await s.call(st.fn, (st.args || []).map(arg), { from: s.accounts[st.who].address, value: st.value ? s.units.parse(st.value) : 0n });
      row.ok = r.ok; if (!r.ok) row.error = r.error;
    }
    row.after = await snapshot(s, story.watch);
    rows.push(row);
  }
  return { version, start, rows };
}

// The differences between the two runs, step by step, in plain words.
export function differences(a, b) {
  return a.rows.map((x, i) => {
    const y = b.rows[i], o = (r) => (r.skipped ? "skipped" : r.missing ? "missing" : r.ok ? "done" : "refused");
    const out = [];
    if (o(x) !== o(y)) out.push("what happened");
    if (x.after.held !== y.after.held) out.push("money held by the contract");
    if (x.after.owner !== y.after.owner) out.push("who owns the project");
    if (x.after.status !== y.after.status) out.push("project status");
    for (const k of Object.keys(x.after.extra)) if (x.after.extra[k] !== y.after.extra[k]) out.push(k);
    return out;
  });
}
