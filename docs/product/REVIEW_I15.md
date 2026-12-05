# Whole review, iteration 15 (I15-3)

Cycle 85, 2026-12-05. Iteration 15 ("what is at stake, in coins", cycles 83–84, D47). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I15-1 Coins per cell, and a summary | Done | Each cell of `/app/safeguard.html` shows what the person in control can take out and their coins overall (both creator wallets together in the two second-wallet cases); concern counts per contract on top. `safeguard-table.test.mjs` (4), e2e `i141` |
| I15-2 Say it where it is decided | Done | Comparison story `capture` (F27), pinned in `compare.test.mjs`; F27 in the supporter guide with a link, e2e `i152`; SCENARIOS S1 cites F27 |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 15
| Cycle | Error | Caught by |
|---|---|---|
| 83 | The coins lines reused the global `.money` class and rendered as boxes: the page grew to 10.3 screens at 390 px | 390 px screenshot |
| 83 | The page said the "both wallets together" line appears when a creator wallet is in control; it appears in every cell of those two cases | Own review of the screenshot against the text |
| 84 | The `capture` summary referred to "the safeguard table" without a link (the summary text is escaped) | Noted in the cycle report; fixed in this cycle: every fix-pair story now ends with a link to the table (e2e `i152`) |
| 84 | (process) The first live RSS check missed the new item; a cache-busting request showed it. Not an output error | Re-check |

## 3. Checked in this review (D46: neighbouring variations of this iteration's claims)
| Claim | Variation tried | Result |
|---|---|---|
| Today's contract never pays coins out, so a captor gains none | The 0.1.68 source, every coin transfer | Holds: the only one is the refund of an overpayment to the buyer (`contracts/flow.sol:151`) |
| P-S1 gives a purchase after the deadline no weight | Avi also made a small purchase (2.72) before the deadline | Holds: P-S1 counts only the 1 early token; Sam receives control and ends +52.72. The next version gives Avi control (+27.2). Pinned in `capture-gain.test.mjs` |
| The creator is told what silence costs | The creator console | Already there: "Stay active… Withdraw released money soon after closing a milestone" (`console.html`) |

### 3.1 What a supporter can do (new material for iteration 16)
The site says what can go wrong for supporters, not what they can do about it. One protective action, tried on the bytecode in this cycle (script, not yet a test): on the next version and on P-S1, if Sam asks for the handover on day 181 before anyone buys, buying is paused at once, Avi's purchase is refused ("Project is not active") and so is his request ("Owner is not inactive"); Sam keeps control. **Unknown:** on a real network a buyer could get a purchase into the same block ahead of the request (transaction ordering). The sandbox runs one transaction at a time and cannot show this.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-ACT | Supporters are told the risks of the safeguard but not the actions that reduce them, or what no action can prevent (the day-179 purchase, F26) | **Iteration 16** |
| G-PS1 (D29), G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As in REVIEW_I14 §4 | Unchanged |

## 5. Iteration 16 plan (agent proposal, within MANDATE §15 authority)
Goal: **what a supporter can do about it.**
1. **I16-1 Actions, tested:** for each case of the safeguard table, whether a supporter action changes the outcome (asking promptly after 180 days, buying more before the deadline, nothing), each answer a run on the bytecode with its limits stated (transaction ordering on a real network).
2. **I16-2 Offer them at the moment of choice:** the supporter app's safeguard box and next step say what helps and what doesn't, linked to the runs; the guide too. Checks per link (D37); 390 px screenshots.
3. **I16-3 Whole review, iteration 16.**
