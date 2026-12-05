# Whole review, iteration 19 (I19-3)

Cycle 97, 2026-12-05. Iteration 19 ("the supporter's side of the end states", cycles 95–96, D51). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I19-1 Ending the project, for supporters | Done | Eighth safeguard case "The creator comes back after 180 days and ends the project first" (F32, F30) and its supporter option; supporter-app note at 180+ days. `safeguard-table.test.mjs`, e2e `i141`, `i142`, `i162` |
| I19-2 Supporter confirmations, every state | Done | Handover confirmation, purchase quote and day-180 step worked out per state. `project-end.test.mjs`, e2e `i191` |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 19
| Cycle | Error | Caught by |
|---|---|---|
| 95 | The new case's link read "Play it yourself" but opened the console with whatever project was saved, not this case | 390 px screenshot before commit |
| 96 | ROADMAP said send *and allowances* work in every state; the matrix covered only sending | Own check after the push (all states ok); pinned in this review |
| before 96 | The supporter app's day-180 step said "any supporter can now hand control over" for a project nobody had bought into, where the contract refuses; e2e `i162` pinned that text | I19-2 state check |
| 96 → 97 | The same flaw stayed in the day-150 step ("in N days any supporter can ask") | Neighbour check in this review (D46) |

**Pattern, third iteration running:** a sentence that predicts what the contract would do, written for the common case. Each review fixes the sentences it finds; none has listed them all. Iteration 20 does.

## 3. Checked in this review (D46)
| Claim | Variation tried | Result |
|---|---|---|
| Day-150 step "in N days any supporter can ask" | Nobody but the owner holds tokens | **Wrong.** Fixed: the same copy check as at 180 days; "Even after 180 days, the contract would refuse a handover as things stand: …". e2e `i191` |
| Send and allowances work in every state | Approve and transferFrom in all 8 states, both versions | Correct; now in `ACTION_MATRIX.md` (15 actions) |
| F32 safeguard case | Archive instead of complete | Same result (`project-end.test.mjs`, F32 tests cover both) |
| Purchase quote while paused | Today's contract, paused after a handover | Purchases still work there, and the quote still offers them (condition is next version only): correct |

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-PREDICT | No list of the app sentences that predict a contract outcome ("would", "will", "can", "in N days"), so each review finds a few more written for the common case | **Iteration 20** |
| G-PS1 (D29), G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As in REVIEW_I16 §4 | Unchanged |

## 5. Iteration 20 plan (agent proposal, within MANDATE §15 authority)
Goal: **no prediction without a run.**
1. **I20-1 The inventory:** every sentence in the apps (console, supporter app, safeguard, compare, play) that says what the contract would or will do, listed with its source: worked out on a copy, pinned by a bytecode test, or neither. Generated where possible, kept in `docs/product/`.
2. **I20-2 Close the "neither" rows:** derive each from a copy run, or pin it with a test across the matrix states, or remove it.
3. **I20-3 Whole review, iteration 20.**
