# Whole review, iteration 22 (I22-3)

Cycle 110, 2026-12-06. Iteration 22 ("every claim a first-time reader meets has a source", cycles 108–109, D57). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I22-1 The inventory, widened | Done | `predictions.test.mjs` reads the product page, the creator, supporter and deploy guides, the test kit and the amount helper, and finds handover phrasings. 159 sentences (was 81) |
| I22-2 Close the "none" rows | Done | `story-heirs.test.mjs`: every next-version story with a handover goes to the largest holder other than the owner at that moment. None 0 |
| HQ verification of dispatch `hq-flowsol-20261204-a` | **Pending** | The brief still showed "Awaiting acknowledgement" for all three tasks at 04:32 UTC |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors found in iteration 22
| Cycle | Error | Caught by |
|---|---|---|
| before 108 | The product page said "the largest current holder" in a second place, missed by the cycle-107 review's own search | The widened inventory (I22-1) |
| 108 | One evidence pointed at "F25 summaries" for a sentence (compare: "In 0.2.0 control first goes to Avi … with the fix … Noa") that test doesn't run; the run is in "F25 (c)" | This review, reading sources against tests |
| 108 | Several "test" sources were assigned by test name only | Read in cycles 109–110 (§3) |
| 109 | A first draft of `story-heirs` expected milestone status 1 for "still open"; the contract's order is Active, Inactive, Completed, so open is 0 | The test itself failed before commit |

## 3. Checked in this review
| Check | How | Result |
|---|---|---|
| Cycle-108 "test" sources | Bodies read in cycles 109–110: ask-claims (anyone asks, control to Sam, buying refused "Project is not active"), today-claims (today-sold, today-paused, F19), compare (paused, capture F27, F25 summaries, F25 (c)), handover-list (stale), guide-claims (0.84 floor), the ACTION_MATRIX rows for today and completed, `story-heirs` (own). Matched by test title only: compare T1, money, silent today, sold, P-S1 ×3, F25 (b); guide-claims earliest milestone and supply; project-end F30, F32 (read in iteration 18) | 46 entries cite a test; those resting on the bodies read hold, with one mislabel (§2), corrected. The rest are matched by title, not read line by line |
| Neighbour (D46): who receives control, all stories | `story-heirs` replays every next-version story; on 0.1.68 `today-claims` | Next version: always the largest holder other than the owner at that moment. 0.1.68: not so (F3, today-sold), as disclosed |

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-INTAKE | The missed HQ dispatch (REVIEW_I21) was a process failure: reading the brief is a step an agent can skip, as reading the lab page was | **Iteration 23**: a script run at cycle start that lists dispatch and task IDs in the brief that `STATE.md` doesn't record |
| G-PV | Raising `page_version` is a procedure step; nothing notices a forgotten raise | **Iteration 23**: the build records a fingerprint of the published interface with the version and refuses a changed interface under an unchanged version |
| G-SRC-READ | Sources matched by test title only (§3) | Accepted; the titles match and the evidence-exists check holds |
| G-END (D53), G-PS1 (D29), G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As before | Unchanged |

## 5. Iteration 23 plan (agent proposal, within MANDATE §15 authority)
Goal: **the two steps that failed silently become checks.**
1. **I23-1 HQ intake check:** `infra/hq_intake.py` fetches the HQ work brief, extracts the dispatch ID and task IDs, and exits non-zero when any isn't in STATE "HQ dispatches". AGENTS.md step 3 runs it. Network failure is reported, not treated as "nothing new".
2. **I23-2 Page version guard:** the build stores a fingerprint of `web/` (excluding data written by the build) next to `page_version`; a changed fingerprint with the same version fails the build until the version is raised.
3. **I23-3 Whole review, iteration 23.**
