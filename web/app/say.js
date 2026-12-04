// R2 prototype (I3-4): plain-sentence actions.
// A small, deterministic set of sentence patterns (no AI, nothing sent anywhere) turns what you type into one
// sandbox action, and shows the exact contract call before anything runs. Pure: no DOM, testable in Node.
//
// ctx = { names: ["Maya (creator)", "Sam", ...], ownerIdx, openIdx (or -1), openTitle, pausedIdx (or -1), pausedTitle, symbol, today }
// today: the project runs today's live contract (0.1.68). Actions it lacks are explained instead of called (I10-2).

const NUMWORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const DAYS = { day: 1, days: 1, week: 7, weeks: 7, month: 30, months: 30, year: 365, years: 365 };

// Plain decimal ("1,250.5") -> 18-decimal units as a string. Throws on anything else.
export function units(text) {
  const t = String(text).replace(/,/g, "").trim();
  if (!/^\d{1,12}(\.\d{1,18})?$/.test(t)) throw new Error(`“${text}” isn't a plain number.`);
  const [w, d = ""] = t.split(".");
  return (BigInt(w) * 10n ** 18n + BigInt((d + "0".repeat(18)).slice(0, 18))).toString();
}
const plainNum = (u) => { const b = BigInt(u), w = b / 10n ** 18n, f = (b % 10n ** 18n).toString().padStart(18, "0").replace(/0+$/, ""); return Number(w).toLocaleString("en-US") + (f ? "." + f.slice(0, 4) : ""); };
const num = (s) => (s in NUMWORDS ? NUMWORDS[s] : Number(String(s).replace(/,/g, "")));

export const EXAMPLES = ["Noa buys for 50 coins", "Wait 30 days", "Close the milestone", "Collect the money", "Sam gives 10 tokens to Avi",
  "Add a milestone of 1000 tokens at 2 coins called Opening day", "Open the milestone", "Wait 6 months", "Noa hands over control", "I'm still active", "Complete the project"];
export const EXAMPLES_TODAY = ["Noa buys for 10 coins", "Wait 30 days", "Close the milestone", "Sam gives 1 token to Avi", "Add a milestone of 1000 tokens at 2 coins called Opening day",
  "Open the milestone", "Wait 6 months", "I'm still active", "Collect the money"];
const NOT_TODAY = {
  collect: "Today's contract (0.1.68) has no way to pay money out, not even to the creator. The coins stay in the contract.",
  handover: "In today's contract (0.1.68) supporters can't hand control over. It happens only when the owner comes back after 180 days of silence and uses the contract.",
  complete: "Today's contract (0.1.68) can't mark a project completed or archived.",
};

export function parseSentence(input, ctx) {
  const raw = String(input || "").trim().replace(/[.!?]+$/, "").replace(/^please\s+/i, "").replace(/\s+please$/i, "");
  const s = raw.toLowerCase().replace(/\s+/g, " ");
  if (!s) return { error: "Type what should happen, for example “Noa buys for 50 coins”." };
  const first = (n) => n.split(" ")[0].toLowerCase();
  const who = (word) => { if (!word) return -1; const w = word.toLowerCase(); if (w === "i" || w === "me") return ctx.ownerIdx; if (w === "creator" || w === "owner") return ctx.ownerIdx; return ctx.names.findIndex((n) => first(n) === w); };
  const nameOf = (i) => first(ctx.names[i]).replace(/^./, (c) => c.toUpperCase());
  const person = (word, fallback) => { const i = word ? who(word) : fallback; if (i < 0) throw new Error(`There's nobody called “${word}” in this sandbox. People: ${ctx.names.map((n) => first(n)).join(", ")}.`); return i; };
  const owner = (word) => person(word, ctx.ownerIdx);
  const ownerNote = (i) => (i === ctx.ownerIdx ? "" : ` ${nameOf(i)} isn't the owner, so the contract should refuse this.`);
  let m;
  try {
    // time
    if ((m = s.match(/^(?:wait|skip|advance|move (?:time )?forward|fast[- ]forward|let) (?:by |for )?(\d+|[a-z]+) (days?|weeks?|months?|years?)(?: pass)?$/))) {
      const n = num(m[1]); if (!Number.isInteger(n) || n < 1 || n > 3650) throw new Error("Choose a whole number of days, weeks, months or years.");
      const days = n * DAYS[m[2]]; if (days > 3650) throw new Error("That's more than ten years.");
      return { time: days * 86400, plain: `The sandbox clock moves forward ${days} day${days === 1 ? "" : "s"}${m[2].startsWith("day") ? "" : ` (${n} ${m[2]})`}.`, call: `No contract call. Only the sandbox clock changes.`, label: `Time moves forward ${days} days` };
    }
    // buy
    if ((m = s.match(/^([a-z]+) (?:buys?|backs? (?:it|the milestone)?|puts? in|invests?|pays?)(?: tokens)? (?:for |with )?([\d.,]+|[a-z]+) ?(?:coins?)?$/))) {
      const i = person(m[1]); const v = units(String(num(m[2])));
      if (ctx.openIdx < 0) return { warn: "No milestone is open right now, so the contract will refuse this.", ...buyAct(i, v) };
      return buyAct(i, v);
    }
    // give tokens
    if ((m = s.match(/^([a-z]+) (?:gives?|sends?|transfers?) ([\d.,]+) (?:tokens?|[a-z]{2,11}) to ([a-z]+)$/))) {
      const i = person(m[1]), j = person(m[3]); const t = units(m[2]);
      if (i === j) throw new Error("Sending tokens to yourself changes nothing.");
      return { action: { fn: "transfer", from: i, args: [ctx.addr(j), { $big: t }], label: `${nameOf(i)} sent ${plainNum(t)} tokens to ${nameOf(j)}` },
        plain: `${nameOf(i)} gives ${plainNum(t)} ${ctx.symbol || "tokens"} to ${nameOf(j)}. Coins don't move.`, call: `transfer(to: ${nameOf(j)}, amount: ${plainNum(t)} tokens) from ${nameOf(i)}` };
    }
    // close
    if ((m = s.match(/^(?:([a-z]+) )?(?:closes?|finish(?:es)?|approves?) (?:the )?(?:open |current )?milestone$|^(?:the )?work is (?:done|delivered)$|^close it$/))) {
      const i = owner(m && m[1]);
      if (ctx.openIdx < 0) throw new Error("No milestone is open, so there's nothing to close.");
      return { action: { fn: "approveFinishMilestone", from: i, args: [ctx.openIdx], label: `${nameOf(i)} closed “${ctx.openTitle}”` },
        plain: ctx.today ? `${nameOf(i)} says “${ctx.openTitle}” is done. Its unsold tokens go to the owner. The coins stay in the contract: today's contract can't pay them out.${ownerNote(i)}` : `${nameOf(i)} says “${ctx.openTitle}” is done. Its locked coins are released to the owner, and its unsold tokens go back to the owner.${ownerNote(i)}`, call: `approveFinishMilestone(milestone: ${ctx.openIdx + 1}) from ${nameOf(i)}` };
    }
    // collect
    if ((m = s.match(/^(?:([a-z]+) )?(?:collects?|withdraws?)(?: the)?(?: released)?(?: money| coins| funds)?$/))) {
      if (ctx.today) return { error: NOT_TODAY.collect };
      const i = owner(m[1]);
      return { action: { fn: "withdrawReleasedFunds", from: i, label: `${nameOf(i)} collected released money` }, plain: `${nameOf(i)} moves the released coins from the contract into their own account.${ownerNote(i)}`, call: `withdrawReleasedFunds() from ${nameOf(i)}` };
    }
    // add milestone
    if ((m = s.match(/^(?:([a-z]+) )?adds? (?:a |the next )?(?:new )?milestone (?:of |with )?([\d.,]+) tokens? (?:at|for) ([\d.,]+)(?: coins?)?(?: each| per token)?(?: (?:called|named|titled) (.+))?$/))) {
      const i = owner(m[1]); const t = units(m[2]), p = units(m[3]);
      const title = (m[4] ? raw.slice(raw.toLowerCase().lastIndexOf(m[4])) : "Next step").slice(0, 120);
      return { action: { fn: "addMilestone", from: i, args: [{ $big: t }, { $big: p }, title, "Added from a plain sentence."], label: `${nameOf(i)} added “${title}”` },
        plain: `${nameOf(i)} adds a milestone “${title}” offering ${plainNum(t)} tokens at ${plainNum(p)} coins each. It starts paused.${ctx.today ? " Today's contract doesn't check it against the tokens left." : ""}${ownerNote(i)}`, call: `addMilestone(tokens: ${plainNum(t)}, price: ${plainNum(p)}, title: “${title}”) from ${nameOf(i)}` };
    }
    // open paused milestone
    if ((m = s.match(/^(?:([a-z]+) )?opens? (?:the )?(?:next |paused )?milestone(?: for supporters)?$|^open it$/))) {
      const i = owner(m && m[1]);
      if (ctx.pausedIdx < 0) throw new Error("There's no paused milestone to open. Add one first.");
      return { action: { fn: "setMilestoneStatus", from: i, args: [ctx.pausedIdx, 0], label: `${nameOf(i)} opened “${ctx.pausedTitle}” for supporters` },
        plain: `${nameOf(i)} opens “${ctx.pausedTitle}”, so supporters can back it.${ownerNote(i)}`, call: `setMilestoneStatus(milestone: ${ctx.pausedIdx + 1}, status: Open) from ${nameOf(i)}` };
    }
    // handover
    if ((m = s.match(/^(?:([a-z]+) )?(?:hands? (?:over )?control(?: to the largest holder)?|hands? over|takes? over|triggers? the (?:safeguard|takeover|handover))$/))) {
      if (ctx.today) return { error: NOT_TODAY.handover };
      const i = person(m[1], ctx.names.length > 1 ? 1 : 0);
      return { action: { fn: "triggerInactivityTakeover", from: i, label: `${nameOf(i)} handed control over` },
        plain: `${nameOf(i)} asks the contract to hand control to the holder it picks from its list (usually the largest; FINDINGS F25). It works only after 180 days without owner activity, and buying then pauses until the new owner restarts.`, call: `triggerInactivityTakeover() from ${nameOf(i)}` };
    }
    // still active / restart
    if ((m = s.match(/^(?:i'?m|i am|([a-z]+) is) still active$|^(?:([a-z]+) )?(?:restarts?(?: the project)?|confirms? (?:they're |i'm )?active)$/))) {
      const i = owner(m[1] || m[2]);
      return { action: { fn: "updateOwnerLastActivity", from: i, label: `${nameOf(i)} confirmed they're still active` }, plain: `${nameOf(i)} tells the contract the owner is still around. This resets the 180-day clock and restarts a paused project.${ownerNote(i)}`, call: `updateOwnerLastActivity() from ${nameOf(i)}` };
    }
    // complete
    if ((m = s.match(/^(?:([a-z]+) )?(?:completes? the project|mark(?:s)? the project (?:as )?completed?|finish(?:es)? the project)$/))) {
      if (ctx.today) return { error: NOT_TODAY.complete };
      const i = owner(m[1]);
      return { action: { fn: "setProjectStatus", from: i, args: [2], label: `${nameOf(i)} marked the project completed` }, plain: `${nameOf(i)} marks the whole project completed. No milestone can be opened again.${ownerNote(i)}`, call: `setProjectStatus(Completed) from ${nameOf(i)}` };
    }
    // give up ownership (today's contract allows it; the next version refuses it)
    if ((m = s.match(/^(?:([a-z]+) )?(?:gives? up|renounces?) (?:the )?(?:ownership|project|control)$/))) {
      const i = owner(m[1]);
      return { action: { fn: "renounceOwnership", from: i, label: `${nameOf(i)} gave up ownership of the project` },
        plain: ctx.today ? `${nameOf(i)} gives the project up for good. Nobody owns it afterwards: no milestone can be added, opened, paused or closed again, and the handover can never happen.${ownerNote(i)}` : `${nameOf(i)} tries to give the project up. The next version refuses this, to protect supporters.${ownerNote(i)}`,
        call: `renounceOwnership() from ${nameOf(i)}`, warn: ctx.today ? "This can't be undone." : undefined };
    }
  } catch (e) { return { error: e.message }; }
  return { error: "I don't know that sentence yet. Try one of the examples.", suggestions: EXAMPLES.slice(0, 5) };

  function buyAct(i, v) {
    return { action: { fn: "buyCurrentOpenMilestoneTokens", from: i, value: v, label: `${nameOf(i)} bought for ${plainNum(v)} coins` },
      plain: `${nameOf(i)} sends ${plainNum(v)} pretend coins to the open milestone${ctx.openTitle ? ` “${ctx.openTitle}”` : ""} and gets tokens back. ${ctx.today ? "The coins stay in the contract: today's contract can't pay them out." : "The coins stay locked until the milestone is closed."}`,
      call: `buyCurrentOpenMilestoneTokens() from ${nameOf(i)}, paying ${plainNum(v)} coins` };
  }
}
