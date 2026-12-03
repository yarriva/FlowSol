// Same story, two contracts (I5-1): plays one list of actions on the live 0.1.68 bytecode and on the next
// version (v0.2.0), and reports what each contract did. No DOM here, so Node tests use the same code.
const DAY = 86400;

export const VERSIONS = [
  { id: "0.1.68", label: "Today: 0.1.68", note: "The contract live on Polygon" },
  { id: "v0.2.0", label: "Next: 0.2.0", note: "The next template version" },
];

// who: account index (0 = Maya, the creator). value in coins. wait in days (before the action).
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
  },
];

async function snapshot(s, watch = []) {
  const f = s.units.format, owner = (await s.read("owner")).toLowerCase();
  const extra = {};
  for (const w of watch) extra[w.label] = w.read ? String(await s.read(w.read)) : f(await s.read("balanceOf", [s.accounts[w.tokensOf].address]));
  const ownerIdx = s.accounts.findIndex((a) => a.address.toLowerCase() === owner);
  return {
    held: f(await s.balanceOf(s.contract)),
    owner: ownerIdx >= 0 ? s.accounts[ownerIdx].name.replace(/ \(creator\)/, "") : owner,
    status: String(await s.read("getProjectStatus")).split(".")[0].replace(/^Pause$/, "Paused"),
    extra,
  };
}

// Plays one story on one version. Returns { version, start, rows: [{ say, missing, ok, error, after }] }.
export async function play(createSandbox, version, story) {
  const s = await createSandbox({ version });
  const start = await snapshot(s, story.watch), rows = [];
  for (const st of story.steps) {
    if (st.wait) s.advance(st.wait * DAY);
    const row = { say: st.say, fn: st.fn };
    if (!s.has(st.fn)) row.missing = true;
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
    const y = b.rows[i], o = (r) => (r.missing ? "missing" : r.ok ? "done" : "refused");
    const out = [];
    if (o(x) !== o(y)) out.push("what happened");
    if (x.after.held !== y.after.held) out.push("money held by the contract");
    if (x.after.owner !== y.after.owner) out.push("who owns the project");
    if (x.after.status !== y.after.status) out.push("project status");
    for (const k of Object.keys(x.after.extra)) if (x.after.extra[k] !== y.after.extra[k]) out.push(k);
    return out;
  });
}
