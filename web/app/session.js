// Shared sandbox session for the Flow.Sol apps.
// The engine is deterministic, so the whole project state is: the wizard config + a list of actions.
// We store both in localStorage and replay them on load, so the project survives reloads and page changes.
const KEY = "flowsol.session.v1";
const A = () => window.FlowAmounts;

export function loadSaved() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } }
function persist(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }
// I3-3: earlier projects are kept on a shelf in this browser. Whatever replaces the current project
// (a new wizard project, an opened link, a story, an import, a reset) first moves it to the shelf.
const SHELF = "flowsol.projects.v1", SHELF_MAX = 12;
export function listShelf() { try { const l = JSON.parse(localStorage.getItem(SHELF) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } }
function writeShelf(l) { try { localStorage.setItem(SHELF, JSON.stringify(l.slice(0, SHELF_MAX))); } catch {} }
export function shelveCurrent() {
  const cur = loadSaved(); if (!cur || !cur.config) return;
  const json = JSON.stringify(cur), l = listShelf().filter((x) => JSON.stringify(x.data) !== json);
  const lastLabel = [...(cur.actions || [])].reverse().find((x) => x && x.label && !("advance" in x))?.label || "";
  l.unshift({ name: String(cur.config.project || "Untitled project").slice(0, 120), last: String(lastLabel).slice(0, 120), steps: (cur.actions || []).length, savedAt: Date.now(), data: cur });
  writeShelf(l);
}
export function replaceCurrent(data) { shelveCurrent(); persist(data); }
export function restoreFromShelf(i) { const l = listShelf(), it = l[i]; if (!it) return false; l.splice(i, 1); writeShelf(l); replaceCurrent(it.data); return true; }
export function removeFromShelf(i) { const l = listShelf(); l.splice(i, 1); writeShelf(l); }
export function clearSaved() { shelveCurrent(); try { localStorage.removeItem(KEY); } catch {} }

export function configFromWizard(st) {
  const U = (v) => A().toUnits(v); // decimal strings, JSON-safe
  return { project: st.project, name: st.token, symbol: st.symbol.toUpperCase(), totalSupply: U(st.supply), minPrice: U(st.minPrice), commitment: st.commitment, firstTokens: U(st.m0tokens), firstPrice: U(st.m0price), firstTitle: st.m0title, firstDescription: st.m0desc, maxCoinsPerPurchase: U(st.cap) };
}
// I10-1: a project may run on today's live contract (0.1.68) instead of the next version. Its settings are fixed in
// its code, so the stored config only describes them for the pages (name, price floor).
export const TODAY = "0.1.68";
export function saveNew(config, contract) { replaceCurrent(contract === TODAY ? { config, contract, actions: [] } : { config, actions: [] }); }
// Reads that only the next version has. On today's contract they return null, and the pages say the contract doesn't track it.
const NEXT_ONLY_READS = new Set(["getMilestoneFunds", "getReleasedFunds", "getUnallocatedTokens"]);

const big = (c) => ({ ...c, totalSupply: BigInt(c.totalSupply), minPrice: BigInt(c.minPrice), firstTokens: BigInt(c.firstTokens), firstPrice: BigInt(c.firstPrice), maxCoinsPerPurchase: BigInt(c.maxCoinsPerPurchase) });

// Opens the saved project, replaying every recorded action. Returns { sb, data, act, advance, timeline }.
let CONTRACT = ""; // set when a session opens; explain() uses it to tell the contract's own shortfall from a holder's
export async function openSession() {
  const data = loadSaved();
  if (!data) return null;
  const { createSandbox } = await import("./engine.js");
  const today = data.contract === TODAY;
  const sb = today ? await createSandbox({ version: TODAY }) : await createSandbox({ version: "configurable", config: big(data.config) });
  CONTRACT = sb.contract.toLowerCase();
  if (today) { const read = sb.read.bind(sb); sb.read = async (fn, args) => (NEXT_ONLY_READS.has(fn) ? null : read(fn, args)); }
  const timeline = [];
  async function apply(a, record) {
    if (a.advance) { sb.advance(a.advance); timeline.push({ t: sb.time(), who: "time", text: a.label || `Time moves forward ${Math.round(a.advance / 86400)} days`, ok: true }); }
    else {
      const from = sb.accounts[a.from || 0].address;
      const args = (a.args || []).map((x) => (x && typeof x === "object" && "$big" in x ? BigInt(x.$big) : x)); // big numbers are stored as { $big: "123" }
      const r = await sb.call(a.fn, args, { from, value: a.value ? BigInt(a.value) : 0n });
      const who = sb.accounts[a.from || 0].name;
      /* F24: an owner action after 180+ days of inactivity hands control over and is then not performed */
      const ho = r.ok && a.fn !== "triggerInactivityTakeover" ? r.logs.find((l) => l.name === "OwnershipTransferredToInvestor") : null;
      if (ho) r.handedTo = sb.accounts.find((x) => x.address.toLowerCase() === ho.args[0].toLowerCase())?.name || ho.args[0];
      /* today's contract (0.1.68) hands control over and still performs the action (checked on its bytecode) */
      const text = (a.label || a.fn) + (ho ? (today ? `. The owner had been inactive for more than 180 days, so this same action also passed control to ${r.handedTo} and paused the project` : `: not performed. The owner had been inactive for more than 180 days, so control passed to ${r.handedTo} instead`) : "");
      timeline.push({ t: sb.time(), who, whoName: who, fn: a.fn, value: a.value || null, text, ok: r.ok, error: r.error, logs: r.ok ? r.logs : [] });
      /* I3-3: refused attempts are recorded too. Replay is deterministic, so they are refused again at the same point and stay in the history. */
      if (record) { data.actions.push(r.ok ? a : { ...a, refused: true }); persist(data); }
      return r;
    }
    if (record) { data.actions.push(a); persist(data); }
    return { ok: true };
  }
  for (const a of data.actions) await apply(a, false);
  return { sb, data, today, timeline, act: (a) => apply(a, true), advance: (seconds, label) => apply({ advance: seconds, label }, true) };
}

// Contract reasons → plain language.
const PLAIN = {
  "No released funds": "There's no money to collect yet. Money is released when you close a milestone.",
  "Milestone is not active": "Only the open milestone can be closed.",
  "Can only close the currently active milestone": "Only the open milestone can be closed.",
  "Another milestone is active": "Another milestone is already open. Close or pause it first.",
  "Allocation exceeds remaining supply": "That's more tokens than are left unassigned.",
  "Price per token must be at least the minimum defined": "The price is below your price floor.",
  "Close the active milestone first": "Close the open milestone before completing the project.",
  "No eligible investor found for ownership transfer": "No holder other than the owner is on the contract's list, so there is no one to hand control to.",
  "Project is not active": "The project isn't active right now, for example because it's completed or paused.",
  "Project is archived": "The project is archived.",
  "Cannot change status of a completed milestone": "A closed milestone can't be reopened.",
  "Error: No active milestone for purchase.": "No milestone is open for buying right now.",
  "Transaction exceeds maximum ETH limit": "That's more than one purchase may send.",
  "Error: Not enough tokens available.": "Not enough tokens are left in this milestone.",
  "Owner is not inactive": "The creator has been active within the last 180 days.",
  "Renouncing ownership is disabled": "Giving up ownership is disabled, to protect supporters.",
};
export const B = (v) => ({ $big: String(v) });
export const explain = (reason) => PLAIN[reason] || (reason?.startsWith("OwnableUnauthorizedAccount") ? "Only the project owner can do this." : reason?.startsWith("ERC20InsufficientBalance") ? (CONTRACT && reason.toLowerCase().includes(CONTRACT) ? "The contract doesn't hold enough of its own tokens for this." : "You don't hold that many tokens.") : reason?.startsWith("ERC20InvalidReceiver") ? "That isn't a valid receiver." : reason?.startsWith("ERC20InsufficientAllowance") ? "You aren't allowed to move that many of their tokens." : reason?.startsWith("ERC20InvalidSpender") ? "That isn't a valid account to allow." : reason?.startsWith("OwnableInvalidOwner") ? "That isn't a valid new owner." : reason?.startsWith("Error: Payment too low") ? "That payment is too small to buy the minimum of 0.1 tokens." : reason || "The contract refused this action.");

/* I13-1: whom a handover would pick. The project is replayed into a separate copy, time is moved past the 180 days
   there if needed, and the handover is run on the copy's contract, so the answer is the contract's own, not a re-derived
   rule. On the next version anyone triggers it; on today's contract (0.1.68) it happens when the creator comes back and
   uses the contract, here by adding a small milestone. The saved project is not touched. */
// heir (optional, an account index): first hand the project to that account on the copy, as the console's handover does (I18-3).
export async function previewHandover(heir) {
  const keep = CONTRACT, copy = await openSession(); CONTRACT = keep;
  if (!copy) return null;
  const { sb, today } = copy, name = (ad) => sb.accounts.find((x) => x.address.toLowerCase() === String(ad).toLowerCase())?.name || ad;
  if (heir !== undefined) { const t = await sb.call("transferOwnership", [sb.accounts[heir].address], { from: String(await sb.read("owner")) }); if (!t.ok) return { none: explain(t.error) }; }
  const before = String(await sb.read("owner")).toLowerCase();
  if (/^0x0+$/.test(before)) return { none: "Nobody owns the project, so there is no one to take control from." };
  const due = Number(await sb.read("getLastOwnerActivityTimestamp")) + 180 * 86400 + 1 - Number(sb.time()), waitDays = due > 0 ? Math.ceil(due / 86400) : 0;
  if (due > 0) sb.advance(due);
  const caller = sb.accounts.find((x) => x.address.toLowerCase() !== before) || sb.accounts[1];
  const r = today ? await sb.call("addMilestone", [10n ** 18n, (17n * 10n ** 17n) / 2n, "x", "x"], { from: before }) : await sb.call("triggerInactivityTakeover", [], { from: caller.address });
  const after = String(await sb.read("owner")).toLowerCase();
  if (today && r.ok && after === before) return { waitDays, self: true, none: "The top supporter on the contract's list is the owner already, so that action would keep control with them but pause the project." };
  if (!r.ok || after === before) return { waitDays, none: r.error === "Project is closed" ? "The project is completed or archived, so control can no longer be handed over."
    : today && r.error === "Project is not active" ? "While the project is paused, today's contract can't hand control over: the actions that would trigger it are refused, and restarting the project resets the 180 days."
    : "No handover would happen now. " + (r.ok ? "" : explain(r.error)) };
  /* the largest holder in fact, not counting the owner it is taken from */
  let top = null, topBal = -1n;
  for (const a of sb.accounts) { if (a.address.toLowerCase() === before) continue; const b = await sb.read("balanceOf", [a.address]); if (b > topBal) { topBal = b; top = a; } }
  const pickBal = await sb.read("balanceOf", [after]);
  return { pick: name(after), pickBal, waitDays, top: top && top.address.toLowerCase() !== after && topBal > pickBal ? { name: top.name, bal: topBal } : null };
}

// I17-1: what adding a milestone would do, worked out on a copy of the project (the saved project is unchanged).
// tokens and price in base units (BigInt). Returns { ok, error, handedTo, unallocAfter, prev: {title, price} | null }.
export async function previewAddMilestone(tokens, price) {
  const keep = CONTRACT, copy = await openSession(); CONTRACT = keep;
  if (!copy) return null;
  const { sb, today } = copy, name = (ad) => sb.accounts.find((x) => x.address.toLowerCase() === String(ad).toLowerCase())?.name || ad;
  const before = String(await sb.read("owner")).toLowerCase(), count = Number(await sb.read("getMilestoneCount"));
  const last = count ? await sb.read("getMilestone", [count - 1]) : null;
  const r = await sb.call("addMilestone", [tokens, price, "preview", "preview"], { from: before });
  const after = String(await sb.read("owner")).toLowerCase(), added = Number(await sb.read("getMilestoneCount")) > count;
  return { ok: r.ok && added, error: r.ok ? (added ? null : "not added") : r.error, handedTo: after !== before ? name(after) : null,
    unallocAfter: today ? null : await sb.read("getUnallocatedTokens"), prev: last ? { title: last.title, price: last.price } : null };
}

// I17-2: what an owner action would do, worked out on a copy of the project (the saved project is unchanged).
// Returns { ok, error, handedTo, tokens: [before, after] of the acting owner, coins: [before, after] of the acting owner,
// held: [before, after] coins in the contract, supply }.
export async function previewAct(fn, args = []) {
  const keep = CONTRACT, copy = await openSession(); CONTRACT = keep;
  if (!copy) return null;
  const { sb } = copy, name = (ad) => sb.accounts.find((x) => x.address.toLowerCase() === String(ad).toLowerCase())?.name || ad;
  const owner = String(await sb.read("owner")).toLowerCase();
  const snap = async () => [await sb.read("balanceOf", [owner]), await sb.balanceOf(owner), await sb.balanceOf(sb.contract)];
  const [t0, c0, h0] = await snap();
  const r = await sb.call(fn, args.map((x) => (x && x.$big !== undefined ? BigInt(x.$big) : x)), { from: owner });
  const [t1, c1, h1] = await snap(), after = String(await sb.read("owner")).toLowerCase();
  return { ok: r.ok, error: r.error, handedTo: after !== owner ? name(after) : null, tokens: [t0, t1], coins: [c0, c1], held: [h0, h1], supply: await sb.read("totalSupply") };
}
