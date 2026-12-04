# Whole review, iteration 9 (I9-3)

Cycle 66, 2026-12-04. Iteration 9 ("every contract function reachable without code, or a stated reason why not", cycles 64–65, D41). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I9-1 What supporters should see; a deliberate handover | Done | Supporter app: the creator's commitment and the contract's own status line, read in plain words. Console: `transferOwnership` with a confirmation. `app/test/support-claims.test.mjs`, e2e block `i91` |
| I9-2 The rest | Done | Allowances (`approve`, `transferFrom`) in the supporter app; `updateMilestoneStatus` in the console while the project is paused. `app/test/abi-coverage.test.mjs`: every state-changing function of the sandbox contract is used by a page, accepted in share links and explained by "Why?". The exception list is empty. Negative test done. e2e block `i92` |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 9
| Cycle | Error | Caught by |
|---|---|---|
| 64 | The console said the new owner collects released money "from then on", which understated the handover: money released earlier and not yet collected goes to the new owner too | 390 px screenshot. Wording now pinned in `support-claims.test.mjs` |
| 64 | The news link pointed to the supporter app, which shows "No project to support yet" to a new visitor | Opening the link without a project. Pointed to the stories page |
| 64 | `STATE.md` header still said "Last cycle: 39" and stage I2-9. Stale for 25 cycles | Reading the file while updating it. No gate yet (see G-STATE below) |
| 64 | The cycle log said 84 app tests; there were 82 | Reading the test output after committing. Corrected in a follow-up commit |
| 65 | The paused console offered "Close: work delivered", which the contract refuses, next to a note saying no milestone can be closed | 390 px screenshot. e2e now checks the button is absent while paused |
| 65 | A draft news item said the sandbox covers "every action the contract can take"; the live 0.1.68 also has `renounceOwnership`, which the sandbox can't run | Re-reading before publishing. Narrowed to the next version |

| 66 | (found in this review) `ARTIFACTS.md` listed whole reviews only up to iteration 7; `REVIEW_I8.md` was missing since cycle 63 | Updating the index. `app/test/docs.test.mjs` now fails when the newest review isn't listed (negative test done) |

**Pattern:** the screenshots keep catching UI contradictions; a counted fact (tests, cycle number) was wrong twice when written by hand. Counts in the cycle log should be copied from the test output in the same step, not typed from memory.

## 3. Checked in this review
### 3.1 Stale texts after iteration 9
The home page, the creator and supporter guides and the test kit were searched for statements about what the sandbox or the contract can and can't do (ownership, commitment, allowances, handover). None became untrue with iteration 9.

### 3.2 Keyboard-only use of the new controls (390×844)
- Console, "silent" story: the new-owner picker is reached by Tab (28 presses from the top), arrow keys change it, Enter on "Hand over" opens the confirmation with focus inside it, Escape cancels, focus returns to the button, and the owner is unchanged.
- Supporter app: the allowance picker is reached by Tab (25 presses), the amount is typed, Enter on "Set allowance" sets it, and focus stays on the button.
Both work. No change needed.

### 3.3 Is the allowance text complete? (found and fixed)
"Setting it again replaces the old amount" is true, but it left out the well-known ERC-20 allowance race: on a real network the allowed account can use the old amount just before the new one takes effect, and then use the new one too. The contract side of this is now shown on the bytecode (allow 3, 3 moved, allow 5, 5 more moved: 8 in total) and the supporter app says so, with the safe way to change an allowance (0 first). Pinned in `support-claims.test.mjs`.

### 3.4 MANDATE §15 "all existing functionality": which contract?
The sandbox's own pages run the next version (the configurable 0.2.0). The contract that **exists** today is the live 0.1.68. In the sandbox it runs only inside the fixed stories of `/app/compare.html`: nobody can operate it freely, without code, through a whole project.
| Function (0.1.68, state-changing) | Reachable without code today? |
|---|---|
| addMilestone, approveFinishMilestone, buyCurrentOpenMilestoneTokens, setMilestoneStatus, updateMilestoneStatus, updateOwnerLastActivity, transfer, transferFrom, approve, transferOwnership | Only as fixed steps in comparison stories, or not at all |
| renounceOwnership | No. Enabled in 0.1.68: it succeeds and the owner becomes the zero address, checked on the bytecode this cycle (F15). Refused in 0.2.0 |
0.1.68 has no `withdrawReleasedFunds`, `setProjectStatus` or `triggerInactivityTakeover`. Its constructor takes only the owner: the project's settings are fixed in the code, as on Polygon.

Reading "existing functionality" as the live contract's is an interpretation, not a stated fact of the mandate. Under it, this is a gap.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-TODAY-HANDS | The live contract (0.1.68) can't be operated hands-on in the sandbox, only watched in fixed stories (§3.4) | **Iteration 10** |
| G-STATE | Nothing checks that the `STATE.md` header matches the last cycle | **I10-2**, a docs test |
| G-PS1 (D29), G-T1 | Shown on the real code; the decisions stay with the owner | Owner |
| G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 10 plan (agent proposal, within MANDATE §15 authority)
Goal: **today's contract, hands-on.** Anyone can run a whole project on the live contract's real code, without code, and see where it differs, not only read it or watch a fixed story.
1. **I10-1 A project on today's contract:** a prepared project on the 0.1.68 bytecode with its fixed settings, run in the same console and supporter app. The pages adapt: actions 0.1.68 lacks are shown as missing, with the reason, and `renounceOwnership`, which it has, is offered behind a clear warning. Saved projects record which contract they run.
2. **I10-2 Checks:** the ABI coverage test extended to 0.1.68; claims about the adapted pages pinned on its bytecode; a docs test for the `STATE.md` header (G-STATE).
3. **I10-3 Whole review, iteration 10.**
