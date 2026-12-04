# Whole review, iteration 10 (I10-3)

Cycle 69, 2026-12-04. Iteration 10 ("today's contract, hands-on", cycles 67–68, D42). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I10-1 A project on today's contract | Done | Story "Today's contract, hands-on" runs the 0.1.68 bytecode in the console and supporter app. What 0.1.68 lacks is shown with the reason, `renounceOwnership` sits behind a warning, and saved projects and share links record the contract. `app/test/today-claims.test.mjs`, e2e block `i101` |
| I10-2 Checks | Done | "Why?" and "Say it" for 0.1.68 (`RULES_TODAY`, the `today` mode in `say.js`). ABI coverage extended to 0.1.68. The accessibility gate loads a 0.1.68 project. `STATE.md` header test (G-STATE). Negative tests done for coverage and the header |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 10
| Cycle | Error | Caught by |
|---|---|---|
| 67 | The plain reading of the status line passed on 0.1.68's wrong countdown (F13) as fact: "74 days left" after 196 days of silence | A browser walk-through of the new story, before committing |
| 67 | The lab banner on a 0.1.68 project said the sandbox runs only the next version | 390 px screenshot |
| 67 | The supporter's "In plain words" said coins stay locked until the milestone closes | Reading the screenshot |
| 67 | A closed milestone read "Closed Closed at…" | e2e output text |
| 67 | (pre-existing) The supporter app's "+181 days" didn't move the clock in the sandbox bar | 390 px screenshot |
| 68 | A test assumed a 10-coin purchase leaves exactly 10 coins in the contract. The contract refunds the rounding remainder. The test was wrong, the page right | The failing test |
| 67–69 | (found in this review) The generic banner on the stories page and the shared-link page still said the sandbox runs only the next version. That has been untrue since cycle 67. The cycle 67 fix covered only pages with a 0.1.68 project loaded | Searching every sandbox page for "next version" wording |
| 67–69 | (found in this review) The shared-link preview didn't say which contract a project runs on | Opening a shared 0.1.68 link |

**Pattern:** adding a second contract to pages written for one made every sentence that assumed "the sandbox runs the next version" a candidate for being wrong. Fixing only the texts in view missed the static ones. When a mode is added, search the whole sandbox for the old assumption in the same cycle.

## 3. Checked in this review
### 3.1 "The sandbox runs the next version" wording (found and fixed)
All sandbox pages and public pages were searched. Five sandbox pages carried a static banner saying the sandbox runs the next version, "not the one live today". It now reads: projects run the next version unless they say they run today's live one (0.1.68). Pages with a 0.1.68 project replace it with a specific banner, as before. The creator guide's "the sandbox creates your project on the next version's contract" stays true: the wizard creates only next-version projects, because 0.1.68's settings are fixed in its code.

### 3.2 A shared 0.1.68 project (found and fixed)
Share → open in a fresh browser → open → reload: the project runs on 0.1.68 throughout, with the right banner. The preview before opening didn't name the contract. It now does ("Today's live contract (0.1.68): no payout, fixed settings" or "The next version (0.2.0)"). The whole path is now in e2e block `i101`.

### 3.3 Where 0.1.68 can be tried
The 0.1.68 project is reachable only from the stories page. The home page's and guides' sections on today's limits link to the comparison page (I5-2), not to the hands-on story. Its risks (F3, F16, F19) can be read about and watched side by side, but no story lets someone try them on 0.1.68 themselves.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-TODAY-RISKS | The live contract's known risks (F3 stale top-supporter list, F16 buying while paused, F19 milestones larger than the tokens left) can't be tried hands-on on 0.1.68 (§3.3) | **Iteration 11** |
| G-TODAY-LINK | No link from the home page or guides to the 0.1.68 story | **Iteration 11** |
| G-PS1 (D29), G-T1 | Shown on the real code; the decisions stay with the owner | Owner |
| G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 11 plan (agent proposal, within MANDATE §15 authority)
Goal: **the live contract's risks, tried by hand.** MANDATE §15 asks for "varied use cases, failure scenarios, security and economic consequences" in a simulation. For the contract that exists today, these are known (FINDINGS) but only readable or watchable.
1. **I11-1 Three stories on 0.1.68:** a supporter who sold everything still receives control (F3); purchases continue while the project is paused (F16); an oversized milestone, then what happens when the contract runs out of tokens (F19). Each opens where the reader acts next, and each statement is pinned on the 0.1.68 bytecode.
2. **I11-2 Link them** from the home page's and the supporter guide's sections on today's limits, with a check per link (D37).
3. **I11-3 Whole review, iteration 11.**
