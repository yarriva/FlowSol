# Whole review, iteration 8 (I8-3)

Cycle 63, 2026-12-04. Iteration 8 ("material for the open owner decisions, on the real code", cycles 61–62, D40). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I8-1 The proposed fix, side by side | Done | P-S1 in the sandbox engine; four stories on `/app/compare.html` (two the fix closes, its trade-off, its remaining case); fee cost measured on the same bytecodes (+15.7%) and pinned |
| I8-2 The released-money question | Done | `#released`: one contract, two timelines; T1 framed as a question with a consideration on each side and no recommendation |
| I8-3 ARTIFACTS check (G-INDEX) | Done | `app/test/docs.test.mjs`: every page in the browser gates must be listed in ARTIFACTS. Negative test done |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 8
| Cycle | Error | Caught by |
|---|---|---|
| 61 | New stories placed before an older one made the intro's "the last four stories" untrue | 390 px screenshot (D38 rule) |
| 62 | The "not done in this timeline" card was invisible: its class `skip` collided with the skip link's off-screen style. The axe and overflow gate missed it, since it was pushed left, not past the right edge | 390 px screenshot. e2e now checks every card is on screen |
| 62 | A first negative test used `git stash`, which reverted the whole file, so its failure proved nothing | Reading its output. Redone with a copy of the file |

**Pattern:** both visual errors were caught by screenshots taken while building, not by gates. The screenshot rule keeps paying off. Each time it catches something, the specific failure gets a gate.

## 3. Checked in this review: MANDATE §15 "all existing functionality accessible without programming"
Every function in the sandbox contract (the configurable 0.2.0) was matched against the sandbox's pages and scripts.
| Function | In the sandbox? | Note |
|---|---|---|
| addMilestone, approveFinishMilestone, buyCurrentOpenMilestoneTokens, setMilestoneStatus, setProjectStatus (Completed and Archived), transfer, triggerInactivityTakeover, updateOwnerLastActivity, withdrawReleasedFunds | Yes | |
| `transferOwnership` | **No** | A creator can't hand the project to someone else on purpose. Only the safeguard moves ownership |
| `getProjectCommitment` | **Not shown to supporters** | The wizard asks the creator for a public commitment, and the supporter never sees it |
| `getOwnerStatus` | Not shown | The supporter app computes "days since activity" itself instead |
| `approve`, `transferFrom`, `allowance` | No | Standard ERC-20 allowances, used by exchanges and other contracts |
| `updateMilestoneStatus` | No | Like `setMilestoneStatus`, but it also works while the project is paused |
| `renounceOwnership` | No (disabled in 0.2.0) | Always refused, by design (F15) |
| `decimals`, `getActiveMilestone`, `getFirstMilestone`, `getInactivityThreshold`, `getInitialSupply`, `tokenURI` | Used indirectly or not needed | Their values show up elsewhere in the UI, or they matter only to programs |

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-FN | Four state-changing functions and the project commitment aren't reachable without code (§3) | **Iteration 9** |
| G-PS1 (D29), G-T1 | Now shown on the real code; the decisions stay with the owner | Owner |
| G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 9 plan (agent proposal, within MANDATE §15 authority)
Goal: **every contract function reachable without code, or a stated reason why not.**
1. **I9-1 What supporters should see:** the creator's public commitment and the contract's own owner-status text in the supporter app. Then `transferOwnership` in the creator console, as a deliberate handover with a clear warning.
2. **I9-2 The rest:** allowances (`approve`, `transferFrom`) as a plain "let someone else move my tokens" tool, and `updateMilestoneStatus` where it differs (while paused). A test fails if a state-changing function in the ABI is neither used by the sandbox nor listed with a reason.
3. **I9-3 Whole review, iteration 9.**
