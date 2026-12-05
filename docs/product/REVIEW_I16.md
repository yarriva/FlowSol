# Whole review, iteration 16 (I16-3)

Cycle 88, 2026-12-05. Iteration 16 ("what a supporter can do about it", cycles 86–87, D48). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I16-1 Actions, tested | Done | Six supporter actions on 0.2.0 and P-S1, each compared with the same case without it (FINDINGS F28). `safeguard-table.test.mjs`; shown on `/app/safeguard.html#act-h`; e2e `i141` |
| I16-2 Offer them at the moment of choice | Done | Supporter app (next version): a next step from day 150, the next step after day 180, "What helps" in the safeguard box; the supporter guide. e2e `i162` |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 16
| Cycle | Error | Caught by |
|---|---|---|
| 86 | Actions that changed nothing showed "Gets control" (in P-S1 Sam gets control without them) | Own review of the first render; each action is now compared with the case without it ("Not needed") |
| 86 | The e2e selector `.case` also matched the new action items | The failing check |
| 87 | Draft said asking "always works" in the sandbox and that no one could buy control "after that" | Own review before commit; the new owner can restart buying later |
| 87 → 88 | **"Nothing a supporter does undoes what was done before the deadline"** in the supporter app contradicted F28: buying more *before* the deadline does win control back (the day-179 case) | Re-reading the published text against F28 in this review. Now: "After the deadline, nothing a supporter does undoes what was done before it; before the deadline, only holding more does." Pinned in `ask-claims.test.mjs` |

**Pattern:** the error of cycle 87 → 88 is a summary sentence written after the detailed results, broader than them. The same shape as the P-S1 claims of iteration 13. Rule D46 covers claims about fixes; it applies equally to summaries of test results: each summary sentence is checked against every row it summarises.

## 3. Checked in this review (D46)
| Claim | Variation tried | Result |
|---|---|---|
| "Any supporter can ask for the handover" | Someone who holds no tokens asks | Goes through on 0.2.0 and P-S1: control goes to the largest holder (Sam) and buying pauses. So "anyone" is accurate, and protection doesn't depend on the threatened supporter being awake. The app now says so |
| "After 180 days any supporter can ask" | Exactly 180 days, then one second more | Refused at exactly 180 days ("Owner is not inactive"), accepted one second later. The app counts whole days rounded down, so on "day 180" its "now" is wrong for at most one second. Accepted as negligible |
| "Asking soon stops a later buyer" | Covered by the non-holder case above and F28 | Holds |
Pinned in `app/test/ask-claims.test.mjs` (5).

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-CREATOR-PREVIEW | The creator console shows a decision's consequences only after it is made. Example: adding a milestone priced below the previous one gives later supporters more tokens per coin (S4); this is disclosed to supporters and in the wizard, not in the console's add form. The same holds for closing (unsold tokens move to the creator) and collecting | **Iteration 17** |
| G-PS1 (D29), G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As in REVIEW_I15 §4 | Unchanged |

## 5. Iteration 17 plan (agent proposal, within MANDATE §15 authority)
Goal: **the creator's decisions, shown before they happen** (the creator-side counterpart of iteration 13).
1. **I17-1 Add a milestone:** as the creator types tokens and price, the console shows what changes for supporters: tokens per coin against the previous milestone (S4), the supply still unallocated, and the floor. Worked out on a copy of the project, like the handover preview.
2. **I17-2 Close and collect:** the confirmations say, in numbers from a copy, where the unsold tokens go, what the creator then holds and how that affects the handover list, and what collecting leaves in the contract.
3. **I17-3 Whole review, iteration 17.**
