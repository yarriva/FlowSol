# Whole review, iteration 7 (I7-3)

Cycle 60, 2026-12-04. Iteration 7 ("every statement about the contracts is checked against the code", cycles 58–59, D36). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I7-1 Supporter and creator guides | Done | `app/test/guide-claims.test.mjs`: 14 statements, all hold |
| I7-2 Deploy guide and remaining pages | Done | Same file: the deploy guide's practice cycle on both versions, compiler and import claims, the amount tool, a console text. One imprecise statement corrected (Remix fetches the newest OpenZeppelin 5.x; the tests use 5.2.0) |
| Evidence from people | **None yet** | Unchanged |

**Coverage now:** every statement about contract behavior on the product page, in the three guides, in the home simulator and on the comparison page is run on the bytecode it speaks for, and each test fails if its statement is reworded without review. Statements that can't be run (no upgrade path, who the owner is) were checked in the source and are recorded in STATE (cycle 58).

## 2. Checked in this review: the repository's own public documents
The claim checks covered the site, but the repository is public too.
| Found | Since | Fix |
|---|---|---|
| **Decision numbers D32, D33 and D34 were used twice.** Owner decisions took them on 2026-12-03 between 06:56 and 07:11 (shared knowledge, YARRIVA HQ, `engineering_exchange`). The agent's iteration decisions reused them from cycle 42 on | Cycle 42 | The agent's three decisions are renumbered D37, D38, D39, each with a note. Every reference that meant them is updated (ROADMAP, STATE, REVIEW_I3–I5). The owner decisions keep their numbers. New test `app/test/docs.test.mjs` fails on any repeated number |
| Root `README.md` said "a safeguard hands control to the largest holder if the creator goes silent", with no version | Before iteration 1 | Now says what the next version does, and that 0.1.68 can do neither |
| `testing/README.md` said CI runs only on `testing/` and `contracts/` changes | Iteration 2 | Lists what CI runs and on which paths |
| `ARTIFACTS.md` and the document map didn't list anything from iterations 3–7 (Say it, kit, comparison, reviews, claims tests) and still called the page "design frozen, D21" | Iterations 3–7 | Updated |

**Cause:** the cycle procedure says to update ARTIFACTS when an output is added, and the agent didn't do it for five iterations. The numbering collision came from picking the next number from the top of the file, where the agent's decisions are, without checking the whole file. The new test covers numbering. ARTIFACTS has no automated check yet (§4).

## 3. The agent's own errors in iteration 7
- The test's text extraction left spaces before punctuation (caught by its own first run).
- The decision-number collision and the missing index updates above. Both are older, and this review found them.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-INDEX | Nothing checks that ARTIFACTS lists each public page | **I8-3** adds a test: every page in the accessibility gate must appear in ARTIFACTS |
| G-PS1 | Owner decision D29: the safeguard fix (P-S1, `templates/v0.2-committed/`) is built and tested, but the only way to see it is to read tests | **I8-1** |
| G-T1 | Owner decision: should released but unwithdrawn money stay with the creator after a handover? | **I8-2** shows the question on the real code. The decision stays with the owner |
| G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 8 plan (agent proposal, within MANDATE §15 authority)
Goal: **material for the open owner decisions, on the real code.** The two open questions about the next version (D29 and T1) can now be shown the same way as today-vs-next.
1. **I8-1 The proposed fix, side by side:** add the P-S1 variant (`v0.2-committed`) to the sandbox engine and run the two capture stories (a second wallet, a last-moment purchase) on 0.2.0 and on P-S1. Node tests on both bytecodes.
2. **I8-2 The released-money question:** a story that shows what happens to released, unwithdrawn money at a handover in 0.2.0, written as a question for the owner and not as a recommendation.
3. **I8-3 Whole review, iteration 8**, including the ARTIFACTS check (G-INDEX).
