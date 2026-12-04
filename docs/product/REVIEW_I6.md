# Whole review, iteration 6 (I6-3)

Cycle 57, 2026-12-04. Iteration 6 ("no claim about today's contract without the real code behind it", cycles 55–56, D35). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I6-1 Two more stories | Done | `/app/compare.html` "paused" (F16) and "sold" (F3), Node tests on both bytecodes, e2e. Results now say "Accepted by the contract", and stories show watched values, because in 0.2.0 an accepted call can carry out only the handover (F24 fix) |
| I6-2 Check the simple simulator | Done | `app/test/sim-claims.test.mjs`: 14 claims checked on their bytecode, 7 messages marked as the simulator's own wording, unclassified messages fail. Found one wrong claim (§2) |
| Evidence from people | **None yet** | Unchanged |

## 2. Wrong or incomplete public claims found in iteration 6
| Claim | Public since | Reality on the bytecode | Found by |
|---|---|---|---|
| Silent creator story: "today, nothing can be done" | Cycle 52 | Today the creator's own return hands over control, and the creator's action still goes through | Source re-read (cycle 54) |
| "Money released before a handover stays with the original creator" | Cycle 9 (simulator), 10 (page), FINDINGS T1 | Only money already withdrawn. Released money still in the contract goes to the new owner | `sim-claims` test (cycle 56) |
| "Closing a milestone now records how many tokens were really sold" (page, supporter guide) | Iteration 1 (F14) | The real figure is only in the `MilestoneClosed` event. The milestone's "sold" counter is still filled to the full amount, as in 0.1.68 | New `page-claims` test (this cycle) |
| A sentence about the safeguard fix sat inside the "Project completion" item, and "after the last milestone" was imprecise (the rule is: no milestone open) | Cycle 48 | — | Re-read (this cycle) |
| "An accessibility check of eleven pages" | Cycle 52 (13 since then) | 13 pages | Re-read (this cycle). Now tied to the gate's own list by a test |

All are corrected. The history stays in Git and in FINDINGS.

**New check this cycle:** `app/test/page-claims.test.mjs` pins the product page's claims about the next version to the v0.2.0 bytecode, and fails if a claim's text changes without the test. Claims about gas and refunds to contract wallets were already pinned by Hardhat (`gas-compare.test.js`, F5 tests).

## 3. Pattern
Three of the five errors were in text written early, before any bytecode-level check existed, and survived 9 to 50 cycles of reviews that re-read the text but didn't run it. **Reading a claim isn't checking it.** Every claim checked against the code in this iteration had a chance to fail, and three did.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-GUIDES | The guides (creator, supporter, deploy) make about 40 statements about the contracts. Only the ones touched this iteration are checked | **I7-1** |
| G-T1 | Design question for the owner: should money already released but not yet withdrawn stay with the creator after a handover? Today's 0.2.0 code gives it to the new owner. Now described correctly; changing it would be a template change | Owner (FINDINGS T1) |
| G-PERSON, G-SR, G-SAY, G-PS1, G-D22, G-LIVE, A11Y-F | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 7 plan (agent proposal, within MANDATE §15 authority)
Goal: **every statement about the contracts in the product is checked against the code.**
1. **I7-1 Supporter and creator guides:** classify every statement about contract behavior, check each on the bytecode it speaks for, as in `page-claims`.
2. **I7-2 Deploy guide and the remaining pages** (tool, kit, sandbox help texts): the same.
3. **I7-3 Whole review, iteration 7.**
