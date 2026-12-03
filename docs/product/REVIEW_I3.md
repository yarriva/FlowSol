# Whole review, iteration 3 (I3-5)

Cycle 48, 2026-12-03. Iteration 3 ("from usable to comfortable", cycles 43–47, D32) aimed at one outcome: **a first-time visitor on a phone gets through a whole lifecycle without help.** This review checks that outcome, MANDATE §1, §15 and §16, the agent's own errors, and plans iteration 4. Proposals are not owner decisions.

## 1. Method (run this cycle)
- `app/test/walkthrough.cjs` at 390×844 and 1280×900 (creator path and supporter path) and `app/test/measure.cjs`.
- A request log over all 12 product and sandbox pages at both widths, and the CI gates (contract tests 84, app tests 15, Slither, e2e, axe on 11 pages).
- A re-read of the public claims that changed since iteration 2.
- **Not done:** no real person, no screen reader, no browser other than Chromium, no real phone.

## 2. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I3-1 Guided first run | Done (gaps) | "Next" card in the console and supporter app. The console starts at 238 px instead of 379. The buy field moved only from 1,333 to 1,275 px; the "Next" card links to it |
| I3-2 Browser checks in CI | Done | Job `browser`: e2e plus the axe gate, with the runner's Chrome. Found three live issues on its first run |
| I3-3 Projects, history, new owner | Done | Project shelf (up to 12). Refused attempts replayed. The console acts as the current owner, so the story continues after a handover |
| I3-4 R2 research | Done (prototype) | "Say it": a sentence becomes one action, with the exact call shown first. 6 parser tests and e2e |

**The outcome:** the scripted newcomer completes both paths with no errors, and every story ends with a sensible "Next" step (e2e checks all 7). Whether a *person* gets through without help is still **unknown**: no one has tried it.

## 3. Found and fixed in this review
| Finding | Since | Fix | Check from now on |
|---|---|---|---|
| The page and the supporter guide said the safeguard gap was "being fixed" / "a fix is being tested". In fact the fix (P-S1) is built and tested and waits for the owner's decision (D29) | Cycle 34–35 | Wording now says exactly that | Claims re-read in each whole review |
| Every page asked for `/favicon.ico` and got a 404 | Iteration 1 | `assets/favicon.svg` linked on all product and sandbox pages | The axe gate now also fails on console errors; a negative test (icon moved away) made it fail as expected |
| The security list didn't mention the browser checks | Cycle 44 | One line added. It's backed by the CI job | CI |

## 4. The agent's own errors in iteration 3
| Found in | Error | Caught by |
|---|---|---|
| 44 | Creator guide wider than a phone, from buttons added in cycle 41 | The new CI axe gate (overflow) |
| 46 | Sandbox tool dialogs had unstyled buttons since the cycle 40 redesign | Looking at a screenshot of a new dialog |
| 43 | A Python edit silently failed (quoting), so a text change didn't happen | Reading the e2e output |
| 48 | Overstated "being fixed" claims (above) | Claims re-read |

**Pattern:** since D32 and the CI gate, errors are caught by machines more often than by chance. The remaining kind is visual: an unstyled control or a crowded phone screen passes every automated check. Screenshots of new UI at 390 px are now part of building it, not only of reviewing it.

## 5. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-PERSON | No real person has used the product (G-SR, G9) | **I4-1:** a five-minute test kit the owner can run with anyone, no tools needed |
| G-NAV | On a phone the sandbox navigation has 7 items in a sliding row; "Say it" and "Stories" start off-screen | **Resolved in cycle 50** (I4-2) |
| G-BUY | The supporter's buy field starts at 1,275 px on a phone | **Resolved in cycle 50:** 799 px (I4-2) |
| G-SAY | "Say it" knows a small English grammar | Kept as a prototype until people have tried it (I4-1 includes it) |
| G-PS1, G-D22, G-LIVE | Owner decisions and the unchangeable live contract | Unchanged (REVIEW_I2 §6) |
| A11Y-F | The concepts keep their own accessibility issues | Kept unchanged as alternatives (D22) |

## 6. Iteration 4 plan (agent proposal, within MANDATE §15 authority)
Goal: **ready for people.** Iterations 2 and 3 made the product usable and checked by machines. What's missing is evidence from people. Owner feedback (§16) still takes priority over every stage.
1. **I4-1 Five-minute test kit:** a page the owner can open next to a friend: three small tasks (back a project, close a milestone, find out what happens if the creator goes silent), what to watch for, and a notes box that turns into a copyable summary. Nothing is uploaded.
2. **I4-2 Phone polish:** a shorter sandbox navigation on phones, and the buy field within the first screen of the supporter app after the "Next" card. Measured with `measure.cjs`.
3. **I4-3 Whole review, iteration 4**, including what the owner learns from the kit, if anything has been reported by then.
