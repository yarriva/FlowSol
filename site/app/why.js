// "Why?" for every past action (I2-8 research direction: explain any past action).
// For each contract function, the checks it makes, in the order the contract makes them (taken from
// templates/v0.2-configurable/FlowSol.sol, including its modifiers). A refused action stops at the first failing
// check, so the checks before it passed and the ones after it were never reached. A done action passed all of them.
const OWNER = { t: "You are the project's current owner", r: (e) => e.startsWith("OwnableUnauthorizedAccount") };
const ACTIVE = { t: "The project is active (not paused, completed or archived)", r: "Project is not active" };
const HANDOVER = { note: "If the owner has been inactive for more than 180 days, this action first hands control to the largest holder other than the owner, and then stops" };
export const RULES = {
  buyCurrentOpenMilestoneTokens: [ACTIVE,
    { t: "You sent some coins", r: "Error: You must send ETH to buy tokens." },
    { t: "The payment is within the per-purchase limit", r: "Transaction exceeds maximum ETH limit" },
    { t: "A milestone is open for supporters", r: "Error: No active milestone for purchase." },
    { t: "The payment buys at least 0.1 tokens", r: (e) => e.startsWith("Error: Payment too low") },
    { t: "Enough tokens are left in the open milestone", r: "Error: Not enough tokens available." },
    { t: "The tokens fit the per-purchase token limit", r: "Cannot purchase more than allowed." },
    { t: "The payment covers the cost (the cost is rounded up, never down)", r: "Error: Insufficient ETH sent." },
    { t: "Any rounding leftover was sent back", r: "Refund failed" }],
  addMilestone: [OWNER, ACTIVE, HANDOVER,
    { t: "The price is at or above the project's price floor", r: "Price per token must be at least the minimum defined" },
    { t: "The new milestone fits the tokens not yet assigned", r: "Allocation exceeds remaining supply" }],
  approveFinishMilestone: [OWNER, ACTIVE, HANDOVER,
    { t: "It's the milestone that is open now", r: "Can only close the currently active milestone" },
    { t: "That milestone is still open", r: "Milestone is not active" }],
  withdrawReleasedFunds: [OWNER,
    { t: "There is released money to collect", r: "No released funds" },
    { t: "The payment to your wallet went through", r: "Withdrawal failed" }],
  setProjectStatus: [OWNER,
    { t: "The new status is Completed or Archived", r: "Only Completed or Archived can be set" },
    { t: "The project isn't archived already", r: "Project is archived" },
    { t: "No milestone is open", r: "Close the active milestone first" }],
  setMilestoneStatus: [OWNER, ACTIVE,
    { t: "The milestone exists", r: "Invalid milestone index" },
    { t: "The new status is open or paused", r: "Invalid status" },
    { t: "The milestone isn't closed", r: "Cannot change status of a completed milestone" },
    { t: "No other milestone is open", r: "Another milestone is active" }],
  triggerInactivityTakeover: [
    { t: "The project isn't completed or archived", r: "Project is closed" },
    { t: "The owner has been inactive for more than 180 days", r: "Owner is not inactive" },
    { t: "Someone other than the owner holds tokens", r: "No eligible investor found for ownership transfer" }],
  updateOwnerLastActivity: [OWNER],
  transfer: [{ t: "The receiver is a valid address", r: (e) => e.startsWith("ERC20InvalidReceiver") },
    { t: "You hold enough tokens", r: (e) => e.startsWith("ERC20InsufficientBalance") }],
  updateMilestoneStatus: [OWNER,
    { t: "The milestone exists", r: "Invalid milestone index" },
    { t: "The milestone isn't closed", r: "Cannot change status of a completed milestone" },
    { t: "The new status is open or paused", r: "Cannot manually set milestone to Completed" },
    { t: "The project isn't completed or archived (a paused project is fine)", r: "Project is closed" },
    { t: "No other milestone is open", r: "Another milestone is active" }],
  transferOwnership: [OWNER, { t: "The new owner is a valid address", r: (e) => e.startsWith("OwnableInvalidOwner") }],
  approve: [{ t: "The account you allow is a valid address", r: (e) => e.startsWith("ERC20InvalidSpender") }],
  transferFrom: [{ t: "You're allowed to move that many of their tokens", r: (e) => e.startsWith("ERC20InsufficientAllowance") },
    { t: "The receiver is a valid address", r: (e) => e.startsWith("ERC20InvalidReceiver") },
    { t: "They hold enough tokens", r: (e) => e.startsWith("ERC20InsufficientBalance") }],
};
// I10-2: the same, for today's live contract (0.1.68), from testing/sources/deployed/FlowToken_0_1_68.sol.
// Its handover runs inside the owner's own action, pauses the project, and the action then carries on (cont).
const HANDOVER_TODAY = { note: "If the owner has been inactive for more than 180 days, this action first hands control to the top supporter on the contract's list and pauses the project, and then carries on", cont: true };
export const RULES_TODAY = {
  buyCurrentOpenMilestoneTokens: [
    { t: "You sent some coins", r: "Error: You must send ETH to buy tokens." },
    { t: "The payment is within the per-purchase limit", r: "Transaction exceeds maximum ETH limit" },
    { t: "A milestone is open for supporters (the project's own status isn't checked)", r: "Error: No active milestone for purchase." },
    { t: "The payment buys at least 0.1 tokens", r: (e) => e.startsWith("Error: Payment too low") },
    { t: "Enough tokens are left in the open milestone", r: "Error: Not enough tokens available." },
    { t: "The tokens fit the per-purchase token limit", r: "Cannot purchase more than allowed." },
    { t: "The payment covers the cost (the cost is rounded up, never down)", r: "Error: Insufficient ETH sent." },
    { t: "The contract holds the tokens it sells", r: (e) => e.startsWith("ERC20InsufficientBalance") }],
  addMilestone: [OWNER, ACTIVE, HANDOVER_TODAY,
    { t: "The price is at or above the project's price floor (the tokens left aren't checked)", r: "Price per token must be at least the minimum defined" }],
  approveFinishMilestone: [OWNER, ACTIVE, HANDOVER_TODAY,
    { t: "It's the milestone that is open now", r: "Can only close the currently active milestone" },
    { t: "That milestone is still open", r: "Milestone is not active" },
    { t: "The contract holds the milestone's unsold tokens, to hand them to the owner", r: (e) => e.startsWith("ERC20InsufficientBalance") }],
  setMilestoneStatus: [OWNER, ACTIVE,
    { t: "The milestone exists", r: "Invalid milestone index" },
    { t: "The new status is open or paused", r: "Invalid status" },
    { t: "The milestone isn't closed (other open milestones aren't checked)", r: "Cannot change status of a completed milestone" }],
  updateMilestoneStatus: [OWNER,
    { t: "The milestone exists", r: "Invalid milestone index" },
    { t: "The milestone isn't closed", r: "Cannot change status of a completed milestone" },
    { t: "The new status is open or paused", r: "Cannot manually set milestone to Completed" }],
  updateOwnerLastActivity: [OWNER],
  renounceOwnership: [OWNER],
  transferOwnership: RULES.transferOwnership, approve: RULES.approve, transfer: RULES.transfer, transferFrom: RULES.transferFrom,
};
const MS = ["open", "paused", "closed"];
const STATUS = ["Active", "Paused", "Completed", "Archived"];

// entry: { fn, ok, error, logs, value, from } from the session timeline. fmt: units → text. nameOf: address → name.
export function whyHtml(entry, { fmt, nameOf, contract, rules: book = RULES }) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  if (!entry.fn) return entry.who === "time" ? "<p>Only the sandbox clock moved. The contract wasn't called.</p>" : "";
  const rules = book[entry.fn] || [];
  const handed = (entry.logs || []).find((l) => l.name === "OwnershipTransferredToInvestor");
  const failAt = entry.ok ? -1 : rules.findIndex((x) => x.r && (typeof x.r === "function" ? x.r(entry.error || "") : x.r === entry.error));
  let out = `<p class="why-h">What the contract checked, in order${entry.ok ? "" : failAt < 0 ? ` (refused with “${esc(entry.error)}”)` : ""}:</p><ol class="why">`;
  let stopped = false;
  rules.forEach((x, i) => {
    if (x.note) { if (handed && !stopped) { out += `<li class="h">↪ ${esc(x.note)}. <strong>That happened here:</strong> control went to ${esc(nameOf(handed.args[0]))}.</li>`; stopped = !x.cont; } else if (!stopped) out += `<li class="n">· ${esc(x.note)}. Not the case here.</li>`; return; }
    if (stopped || (failAt >= 0 && i > failAt)) out += `<li class="n">○ ${esc(x.t)}: <em>not reached</em></li>`;
    else if (i === failAt) out += `<li class="x">✗ ${esc(x.t)}: <strong>no</strong>, so the contract refused and nothing changed</li>`;
    else out += `<li class="v">✓ ${esc(x.t)}</li>`;
  });
  out += "</ol>";
  if (entry.ok) {
    const C = (contract || "").toLowerCase(); const fx = [];
    if (entry.value && BigInt(entry.value) > 0n) fx.push(`${esc(entry.whoName || "The sender")} sent ${fmt(BigInt(entry.value))} coins with it`);
    for (const l of entry.logs || []) {
      const a = l.args;
      if (l.name === "Transfer") fx.push(`${a[0].toLowerCase() === C ? "The contract" : esc(nameOf(a[0]))} gave ${fmt(BigInt(a[2]))} tokens to ${a[1].toLowerCase() === C ? "the contract" : esc(nameOf(a[1]))}`);
      else if (l.name === "MilestoneClosed") fx.push(`Milestone ${Number(a[0]) + 1} closed: ${fmt(BigInt(a[1]))} tokens sold, ${fmt(BigInt(a[2]))} unsold`);
      else if (l.name === "FundsReleased") fx.push(`${fmt(BigInt(a[1]))} coins of milestone ${Number(a[0]) + 1} were released to the owner`);
      else if (l.name === "FundsWithdrawn") fx.push(`${fmt(BigInt(a[1]))} coins were paid to ${esc(nameOf(a[0]))}`);
      else if (l.name === "MilestoneStatusChanged") fx.push(`Milestone ${Number(a[0]) + 1} is now ${MS[Number(a[1])] || a[1]}`);
      else if (l.name === "MilestoneUpdated") fx.push(`Milestone ${Number(a[0]) + 1} was published: ${fmt(BigInt(a[1]))} tokens at ${fmt(BigInt(a[2]))} coins each`);
      else if (l.name === "ProjectStatusUpdated") fx.push(`The project is now ${STATUS[Number(a[0])] || a[0]}`);
      else if (l.name === "OwnershipTransferredToInvestor") fx.push(`Control passed to ${esc(nameOf(a[0]))}`);
    }
    out += fx.length ? `<p class="why-h">What changed, from the contract's own records:</p><ul class="why">${fx.map((x) => `<li>${x}</li>`).join("")}</ul>` : `<p class="why-h">No recorded change besides the action itself.</p>`;
  }
  return out;
}
export const WHY_CSS = `.why{list-style:none;padding:0;margin:.3em 0 .5em;display:grid;gap:4px;font-size:.88rem}.why .v{color:var(--ok)}.why .x{color:var(--bad)}.why .n{color:var(--muted)}.why .h{color:var(--warn)}.why-h{margin:.6em 0 0;font-size:.74rem;font-weight:650;text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}details.whyd summary{cursor:pointer;font-size:.84rem;color:var(--accent);margin-top:6px;width:fit-content}details.whyd[open]{border-top:1px solid var(--line);margin-top:8px;padding-top:4px}`;
