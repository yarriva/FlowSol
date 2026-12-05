# Whole review, iteration 14 (I14-3)

Cycle 82, 2026-12-05. Iteration 14 ("the safeguard, case by case, in one place", cycles 80–81, D46). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I14-1 One table | Done | `/app/safeguard.html`: seven cases × three contracts (0.1.68, 0.2.0, P-S1), who controls the project at the end and their tokens. The page and `app/test/safeguard-table.test.mjs` call the same `buildTable()`. e2e `i141` |
| I14-2 Link it | Done | From the supporter app's safeguard box (both contract versions), the supporter guide and the comparison page. e2e `i142` follows all four |
| Evidence from people | **None yet** | Unchanged |

Concern marks in the table: today 5 of 7, next version 6 of 7, P-S1 3 of 7 (F26, the day-179 purchase, F25 (c)). In the F3 row, Avi (next) versus Noa (P-S1) is the open decision D29 and is not marked.

## 2. The agent's own errors in iteration 14
| Cycle | Error | Caught by |
|---|---|---|
| 80 | The page's lead said the contract hands the project over when the creator is silent. Today's contract needs the owner to act | Reading the 390 px screenshot against the today column |
| 80 | "In the next version any holder can ask for it": not tested for non-holders | Own review before commit; reworded to "a supporter" |
| 80 | Drafted eight rows; two (`sold`, `market`) are the same timeline | The first run printed identical outcomes |
| 80 | The F25 rows on today's contract were labelled with the F25 story, but there the second handover never happens (the project stays paused) | Per-cell list of refused steps; a per-case note now says so |
| 81 | none found | |

## 3. Checked in this review
### 3.1 The today column's model (D46: a neighbouring variation)
Today's contract checks for a handover only when the owner adds or closes a milestone. The table uses "adds a milestone". Variation tried: the owner closes the open milestone instead (`approveFinishMilestone`). Where a milestone is open (market, lastminute, justbefore, the first handover in staleowner), the result is the same controller with the same tokens. Where none is open (wallet, puppetbuys, formerowner), closing is refused and nothing is handed over, so adding a milestone is the only trigger the owner has there. The column holds. (Script run in this cycle; not kept as a test, because the table test already pins the chosen model.)

### 3.2 What a handover is worth in coins (found: FINDINGS F27)
The table answers "who", not "what it costs". T1 says the new owner can close the open milestone and withdraw its money. Combined with S1, on the bytecode (`app/test/capture-gain.test.mjs`): Sam buys for 27.2; after 181 days Avi buys for 50 and asks for the handover; Avi restarts, closes and withdraws.
| Contract | Gets control | Their coins at the end |
|---|---|---|
| 0.2.0 (both builds) | Avi | **+27.2**: his 50 back and Sam's 27.2 |
| P-S1, purchase on day 181 | Sam | +50: Avi's money (T1) |
| P-S1, purchase on day 179 | Avi | **+27.2** |
| 0.1.68 | Avi | −50: the money stays in the contract |
So the last-moment capture (S1) is not only a loss of control for supporters but a profit for the captor, and P-S1 leaves it profitable one day earlier.

### 3.3 The table's length
At 390 px the page is 7.1 screens; the first case starts 715 px down; 21 cells stacked. A reader who wants the column totals has to count them. Assigned to I15-1.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-STAKE | The safeguard table shows who ends in control, not what they can take out. F27: on the next version and on P-S1 (day 179) a captor ends up with the earlier supporters' money | **Iteration 15** |
| G-PS1 (D29) | Unchanged, plus F27: P-S1 removes the profit of a capture after the deadline, not on day 179 | Owner |
| G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 15 plan (agent proposal, within MANDATE §15 authority)
Goal: **what is at stake, in coins.**
1. **I15-1 Coins per cell, and a summary:** each cell of the safeguard table also shows what the person in control can take out (restart, close the open milestone, withdraw) and their net coins; a short summary of concern counts per contract at the top. Generated from the same runs and pinned.
2. **I15-2 Say it where it is decided:** F27 in the supporter guide, the comparison material for D29 (a `capture` story on the comparison page) and SCENARIOS; checks per link (D37).
3. **I15-3 Whole review, iteration 15.**
