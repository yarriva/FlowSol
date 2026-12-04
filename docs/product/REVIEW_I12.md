# Whole review, iteration 12 (I12-3)

Cycle 75, 2026-12-04. Iteration 12 ("who holds the tokens", cycles 73–74, D44). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I12-1 Show the holdings | Done | Supporter app, "Where the tokens are": owner, contract (split by milestone allocation on the next version), everyone else, with shares. e2e `i121` compares every figure with a direct contract read |
| I12-2 A story | Done | `grab`: the creator ends with 7,860 of 8,000 tokens without a sale; the handover still leaves the owner out. Replayed on the configurable bytecode (`supply-claims.test.mjs`), linked from the supporter guide |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 12
| Cycle | Error | Caught by |
|---|---|---|
| 72 | The iteration 11 review's first draft said holding the supply keeps the creator in control on the next version. It doesn't: the owner is excluded from the handover | Testing the sentence on the bytecode before committing |
| 73 | A variable name clash broke the whole supporter page | A browser walk before any test ran |
| 73 | Shares were truncated: 15 of 360,000 tokens read "0%" | Reading the walk's output |
| 73 | The deploy failed at GitHub; re-running the failed job made it worse (duplicate artifact) | CI job status; recovered with a manual dispatch |
| 74 | Shares could add up to 100.1% | Reading the walk's output; the box now says shares are rounded |
| 73–75 | (found in this review) Once someone else runs the project, the creator's tokens were counted under "Everyone else". In the silent story that hid 1,720 tokens (21.5%) | Walking the stories where control has changed |

## 3. Checked in this review
### 3.1 The creator's tokens after a handover (found and fixed)
"Where the tokens are" had three groups: the owner, the contract, everyone else. After a handover the creator is no longer the owner, so the creator's holding disappeared into "Everyone else": 1,720 of 8,000 tokens in the silent story, 89,985 of 360,000 in `today-sold`. The box now shows the creator on a row of its own whenever someone else runs the project, or nobody does. e2e `i121` covers it.

### 3.2 Who the handover really picks, on the next version (found: FINDINGS F25)
Looking at the creator's 21.5% raised a question: could the creator win control back? On the bytecode of `v0.2.0` and the configurable variant the sandbox runs:
- **(a)** After the silent story's handover to Sam, Sam goes silent too. The next handover goes to **Noa (80 tokens)**, not to the creator (1,720), although the creator is the largest holder and not the owner.
- **Mechanism:** the contract keeps a list of the 10 largest holders, updated on every token movement except those of whoever runs the project (`_update` skips `owner()`). The creator received every unsold token while running the project, so she was never put on the list.
- **(b)** After the creator sends a single token, she is on the list with her full balance, and wins the next handover.
- **(c)** The mirror case: Sam, while running the project, sends all his tokens away. The list keeps his old balance. Two handovers later he wins control again **holding no tokens**.

All four v0.2 variants have the same line. The ranking-by-purchases variant (P-S1, `v0.2-committed`, awaiting the owner's decision D29) behaves differently in the tests: the creator, who bought nothing, doesn't win after moving a token, and a holder who only received tokens has no weight. **Corrected in cycle 78:** P-S1 does not avoid (c). Its list skips the owner's movements too, so Sam keeps the weight of the 10 tokens he bought and wins a later handover holding none. The cycle 75 test stopped one handover too early. Pinned in `app/test/handover-list.test.mjs`. The contract is not changed (standing constraint).

The product said "The ranking follows transfers" (home page) and "the largest holder" (supporter app, console). Corrected: the home page states the exception, the supporter app's handover box says "largest holder" means the largest on the contract's own list and explains the gap, the console says "the largest holder on the contract's list", and the supporter guide's warning adds it. Each sentence is pinned in a test.

### 3.3 Not changed
"Why?", "Say it" and the handover button still say "the largest holder" as a short label. The full rule is next to the button in the supporter app. Accepted.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-F25 | The next version's handover can pick a former owner by an old balance, or skip a large former owner (§3.2). Visible only as text; no story shows it, and the supporter app doesn't say whom a handover would pick | **Iteration 13** |
| G-PS1 (D29) | P-S1 avoids F25 (b) in the tests, not (c) (corrected in cycle 78; see §3.2). Material for the owner's decision; the decision stays with the owner | Owner |
| G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 13 plan (agent proposal, within MANDATE §15 authority)
Goal: **who gets control, shown before it happens.** MANDATE §15 asks for failure scenarios with their security consequences. F25 is one, on the next version itself.
1. **I13-1 Whom a handover would pick:** the supporter app names the account the contract would hand control to, found by running the handover on a copy of the sandbox, not by re-deriving the rule. Shown next to the button, with the gap from §3.2 when the pick isn't the largest holder in fact.
2. **I13-2 A story for F25:** a former owner sends every token away, and two handovers later gets control back holding none. Opens in the supporter app; replayed on the bytecode; linked where the handover gap is described (D37).
3. **I13-3 Material for D29:** the comparison of the next version and P-S1 adds F25, with the tests' results. No recommendation.
4. **I13-4 Whole review, iteration 13.**
