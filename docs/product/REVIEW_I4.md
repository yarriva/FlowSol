# Whole review, iteration 4 (I4-3)

Cycle 51, 2026-12-03. Iteration 4 ("ready for people", cycles 49–50, D33) set out to get evidence from people and to make the phone experience uncrowded. Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I4-1 Five-minute test kit | Done | `/kit.html`: three tasks on the prepared projects, what to watch for, timer, results and notes, a summary to copy or save, nothing uploaded. e2e and the axe gate |
| I4-2 Phone polish | Done | Buy field at 799 px on 390×844 (was 1,275); sandbox navigation fits (was 107 px off-screen). Guarded by the phone layout gate in CI |
| Evidence from people | **None yet** | No test summary has been reported. The kit is ready; using it is up to the owner |

## 2. Checked in this review: keyboard-only paths (new)
No gate covered keyboard use. A keyboard-only run at 390×844 this cycle:
- Home page → "I want to back one" (7 Tab presses) → "Open this project" has focus → amount → Buy (1 Tab) → bought. Works.
- The collapsed "In plain words" opens with Enter. "Say it": Enter checks the sentence and moves focus to "Run it"; Enter runs it. The kit: radio buttons with arrow keys, notes reach the summary. All work.
- **Found:** reaching the amount field took 26 Tab presses, 9 of them through the people picker (one button per person). **Fixed:** the picker is now a radio group, so it's one Tab stop, with arrow keys, Home and End to move between people. Now 18. This is guarded by a new e2e block, along with the "Say it" Enter path.

## 3. The agent's own errors in iteration 4
- Cycle 49: an e2e expectation didn't match the kit's own wording ("not marked" vs "(not marked)"). Caught by the failing run. The product was right.
- No public claim needed correcting. The new claims (the kit, the phone layout) are each backed by a check in the same cycle (D32).

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-PERSON | No evidence from a real person | Owner, with `/kit.html`. Not blocking |
| G-TODAY | The sandbox runs only the next version. What the **live** contract does is shown by the simplified simulator on `/` and in text, though the engine already runs the live 0.1.68 bytecode (`engine.test.mjs`) | **I5-1** |
| G-SR | No screen-reader listening test | Owner check. Keyboard paths are now gated |
| G-SAY, G-PS1, G-D22, G-LIVE, A11Y-F | As in REVIEW_I3 §5 | Unchanged |

## 5. Iteration 5 plan (agent proposal, within MANDATE §15 authority)
Goal: **today and tomorrow, side by side, on the real code.** People should be able to see for themselves what the contract live on Polygon does differently from the next version, not only read it.
1. **I5-1 Same story, two contracts:** a sandbox page that plays the same actions on the live 0.1.68 bytecode and on the next version, step by step, with the differences highlighted in plain words (for example: the money stays locked forever in 0.1.68; a supporter can't trigger the safeguard). Tested in Node against both bytecodes and in e2e.
2. **I5-2 Link it** from the places that describe today's limits (the home page's "today vs next" content and the supporter guide), with checks for each link (D32).
3. **I5-3 Whole review, iteration 5.**
