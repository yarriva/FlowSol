# Whole review, iteration 13 (I13-4)

Cycle 79, 2026-12-04. Iteration 13 ("who gets control, shown before it happens", cycles 76–78, D45). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I13-1 Whom a handover would pick | Done | The supporter app names the pick, worked out by running the handover on a copy of the project (`previewHandover()`); says when it isn't the largest holder. e2e `i131` |
| I13-2 A story for F25 | Done | `stale`: the safeguard names Sam with 0 tokens, and pressing it gives him control. e2e `i132`; linked from the supporter guide |
| I13-3 Material for D29 | Done | Comparison stories `formerowner`, `staleowner`; outcomes and summaries pinned in `compare.test.mjs` |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 13
| Cycle | Error | Caught by |
|---|---|---|
| 75 → 78 | **Said P-S1 avoids F25 "in the tests"** (guide, FINDINGS, REVIEW_I12, D45, news). Wrong for F25 (c). The test returned one handover before the case it was meant to show | Running the same sequence on the comparison page, which plays every step on both versions |
| 76 | The button said "Hand control to the largest holder" under a sentence saying the pick isn't the largest holder | 390 px screenshot |
| 76 | Raw contract text ("Project is closed") and a double period in the preview | Browser walk output |
| 77 | The confirmation said "without creator activity" and "Control goes to the largest current holder"; the result said "handed control to the largest holder" | Pressing the button in the new story |
| 78 | An e2e regex expected step numbers in the text; they come from CSS | The failing check |
| 35 → 79 | (found in this review) SCENARIOS said "S2 closed" by P-S1. Only for a second wallet that receives tokens; one that buys them wins in both versions, at no cost to the creator (F26) | Testing the neighbour of the claim, as §3.1 describes |

**Pattern:** a claim that a fix closes a case was tested on the case the fix was designed for, and stopped there. Both errors about P-S1 (cycle 35's "S2 closed", cycle 75's "avoids F25") came from not trying the nearest variation: the same actor taking a slightly different step (buying instead of receiving; selling while owner instead of while not). **Rule for future claims of the form "X closes Y":** test at least one neighbouring variation before writing it, and say which variations were tried.

## 3. Checked in this review
### 3.1 Other P-S1 claims that rest on a narrow test (found: FINDINGS F26)
The planned check. Each P-S1 claim in SCENARIOS, FINDINGS and the comparison page was tried with one neighbouring variation:
| Claim | Variation tried | Result |
|---|---|---|
| A wallet that only received tokens has no weight (S2) | The second wallet buys instead | **Wins in both versions** (F26); the creator's side ends 27.2 coins up |
| A seller who sold out counts 0 | The seller runs the project at the time | **Keeps the weight** (F25 (c), cycle 78) |
| A purchase after the deadline carries no weight (S1) | A purchase on day 179 | Wins in both: already disclosed as the residual |
| A secondary-market buyer gains no weight | (the trade-off itself) | Holds: `market` story |
F26 is now a comparison story (`puppetbuys`), linked from the supporter guide, and SCENARIOS, FINDINGS and the guide are corrected.

### 3.2 The handover preview
`previewHandover()` replays the project on every render of the supporter app. On the longest story (`healthy`, 21 steps) the preview text appeared in tens of milliseconds in the walks. The saved project is unchanged after it (e2e `i131`). Accepted.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-SAFEGUARD | The ways a handover can go to someone other than the intended supporter are now known in eight cases (F3 on 0.1.68; a paused 0.1.68 project that can't be handed over at all, cycle 76; S1; S2; F25 (b); F25 (c); F26; the day-179 residual), spread over FINDINGS, SCENARIOS, the guide and the comparison page. No single place says, per case, which version it affects and whether P-S1 changes it | **Iteration 14** |
| G-PS1 (D29) | P-S1 closes S1 and S2-by-transfer, and F25 (b); not F25 (c), F26 or the day-179 residual. Material, not a recommendation | Owner |
| G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 14 plan (agent proposal, within MANDATE §15 authority)
Goal: **the safeguard, case by case, in one place.**
1. **I14-1 One table:** a section for supporters listing every known case where control can go to someone other than the intended supporter, with, per case, today's contract, the next version and P-S1 (affected or not), each cell backed by a run on the bytecode and a link to play or compare it. The table is generated from the tests' own runs, so it can't drift.
2. **I14-2 Link it** from the supporter app's safeguard box, the supporter guide and the comparison page (D37).
3. **I14-3 Whole review, iteration 14.**
