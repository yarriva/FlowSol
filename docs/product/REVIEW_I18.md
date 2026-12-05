# Whole review, iteration 18 (I18-3)

Cycle 94, 2026-12-05. Iteration 18 ("every action, in every state", cycles 92–93, D50). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I18-1 The matrix | Done | `docs/product/ACTION_MATRIX.md`: 13 actions × 8 states × 2 versions, generated from the bytecode by `app/test/action-matrix.test.mjs` |
| I18-2 Fix the mismatches | Done | F30 (ending a project with a paused milestone locks its coins) and F31 (only "I'm still active" restarts the 180-day count): console and supporter-app texts, `project-end.test.mjs`, `owner-clock.test.mjs`, e2e `i181`, `i182` |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 18
| Cycle | Error | Caught by |
|---|---|---|
| 92 | STATE and ROADMAP said adding or closing a milestone restarts the 180-day count on 0.1.68. It wasn't checked, and it's wrong | Cycle 93's test of every owner action on every version |
| 93 | The handover confirmation said "any supporter can hand control to the largest holder right away" (next version) and "would hand control to the top supporter" (0.1.68). When the new owner *is* the largest holder, the next version refuses the handover ("No eligible investor") and 0.1.68 keeps control with them but pauses the project | Neighbour check in this review (D46): hand the project to Sam, the largest holder |
| 92 | F30's advice "open the milestone and close it first" is wrong after 180 silent days on the next version: closing then hands control over instead (F29) | Neighbour check in this review: the same dialog after 181 days |

**Pattern:** a sentence that names who would get control, or what an action would do, written from the common case instead of worked out on a copy of the project. Iteration 17 found this pattern too; the previews fixed the cases it found, not the habit.

## 3. Checked in this review (D46)
| Claim | Variation tried | Result |
|---|---|---|
| Handover confirmation names who would take control | New owner = the largest holder (Sam); new owner = Lea at day 100 and day 181 | Fixed: now worked out on a copy (`previewHandover(heir)`): "would hand control to Sam", or "No holder other than the owner is on the contract's list…", or on 0.1.68 "would keep control with them but pause the project". e2e `i182` |
| F30 warning's advice | Owner silent for 181 days | Fixed: "press “I'm still active” first (closing now would hand control over instead), then open the milestone and close it". Tested: confirm, open, close works and keeps control |
| Ending the project after 180 silent days | Complete and archive, both v0.2 variants | **New FINDINGS F32:** not replaced by a handover (unlike add/close, F29): it happens, and the handover is refused from then on. The console now says so before the press |
Pinned in `project-end.test.mjs` (now 10) and `owner-clock.test.mjs` (now 31).

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-SUP-END | F32 seen from the supporter side: a creator who comes back after 180 days can end the project before anyone asks, which blocks the handover for good and, with a paused milestone, locks its coins (F30). The safeguard table and the supporter app don't show this case | **Iteration 19** |
| G-SUP-ACT | The supporter app's own confirmations (buy, send, allow, ask) haven't been compared with the matrix states the way the console's were | **Iteration 19** |
| G-PS1 (D29), G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As in REVIEW_I16 §4 | Unchanged |

## 5. Iteration 19 plan (agent proposal, within MANDATE §15 authority)
Goal: **the supporter's side of the end states.**
1. **I19-1 Ending the project, for supporters:** add the F32 case (creator returns after 180 days and ends the project) to the safeguard table on every version, with what a supporter can still do; say it in the supporter app when the 180 days have passed.
2. **I19-2 Supporter confirmations, every state:** each supporter action's confirmation and note, compared with the matrix states; fix what differs, each with a check.
3. **I19-3 Whole review, iteration 19.**
