# Whole review, iteration 23 (I23-3)

Cycle 113, 2026-12-06. Iteration 23 ("the two steps that failed silently become checks", cycles 111–112, D58). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I23-1 HQ intake check | Done | `infra/hq_intake.py`, run at the start of cycles 112 and 113: exit 0 (dispatch hq-flowsol-20261204-a, 3 tasks, recorded); `hq-intake.test.mjs` |
| I23-2 Page version guard | Done, tightened here | `infra/build_site.py` `check_page_version`; `page-version.test.mjs` (4 tests) |
| HQ verification of dispatch `hq-flowsol-20261204-a` | **Pending** | The brief still shows "Awaiting acknowledgement" for all three tasks |
| Evidence from people | **None yet** | Unchanged |

## 2. Weaknesses found in the agent's own iteration-23 work, and what was done
| Weakness | Consequence | Done in this cycle |
|---|---|---|
| The guard compared version strings for equality only | A cycle could change `web/` and lower the version (0.2.3 → 0.2.2), and the build would record it | A lower version than the recorded one is refused |
| After one build records a raised version, any further `web/` edit in the same cycle failed | The agent would have had to raise the version once per edit within a cycle, inflating it | A version raised in the working tree and not yet committed covers further edits; a committed version doesn't. Decided by comparing with `HEAD:content/progress.json` |
| The intake check reads only the HQ brief, not the lab page's publisher instructions | If HQ placed a dispatch only on the lab page, the check would pass | Accepted: the brief is the source the lab page links to (HQ `publisher-brief` record); AGENTS.md step 3 still names the lab page for reading |
| The intake check confirms an ID is recorded, not that its disposition is current | A task recorded "accepted" and never finished passes | Accepted: dispositions are reviewed in each whole review; HQ verifies |

## 3. Checked in this review
| Check | How | Result |
|---|---|---|
| Intake regex against non-dispatch IDs | `hq-control-map-claude-review-20261205` (an HQ request ID) | Not matched as a dispatch (it has no date right after the second part) |
| Guard end to end | Cycle 112: one byte added to `web/kit.html` | Build refused, exit 1 |
| Guard in CI | `page-version.test.mjs` compares the committed `web/` with the record | Passes on the cycle-112 commit |

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-PS1-MATRIX | The action matrix (iteration 18) covers 0.1.68 and 0.2.0, not the proposed fix P-S1 (`templates/v0.2-committed/`), which waits for the owner (D29). The owner can't see, action by action, where P-S1 behaves differently from 0.2.0 | **Iteration 24** |
| G-INTAKE-LAB, G-DISPOSITION | §2 | Accepted |
| G-END (D53), G-PS1 (D29), G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As before | Unchanged |

## 5. Iteration 24 plan (agent proposal, within MANDATE §15 authority)
Goal: **the proposed fix, action by action.**
1. **I24-1 P-S1 in the action matrix:** a third section for `v0.2-committed`, the same 15 actions × 8 states, from runs on its bytecode.
2. **I24-2 Where it differs:** every cell where P-S1 differs from 0.2.0, listed in `ACTION_MATRIX.md` with whether an existing document (compare page, safeguard table, END_STATE_OPTIONS) already describes it; any undescribed difference becomes a finding.
3. **I24-3 Whole review, iteration 24.**
