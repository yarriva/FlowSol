# D22: bringing concept D to the main page (I25-1)

**Status:** plan, cycle 114, 2026-12-06. The owner selected concept D, the side-by-side comparison, as the product experience direction (D22, 2026-12-06), and recorded that applying it to the main page is separate work. This document is the inventory for that work: what the main page has today, what concept D has, and where each part goes, so that nothing is lost on the way.

## What each page is today
| | Main page `/` (v2, "Dusk") | Concept D `/concepts/d-side-by-side/` |
|---|---|---|
| Opening | Hero: one sentence, two doors (creator, supporter), the money-flow picture | "Crowdfunding vs Flow.Sol: the same album, two ways": a 12-month slider showing where the money is in each model, and a "creator goes silent in month 5" switch |
| Comparison | None with other funding models | A six-row table: when supporters pay, when the creator gets money, what supporters see, if the creator disappears, middleman, proof of work |
| Sandbox | Doors into the sandbox, "Play one funding round" simulator, stories | None (a simplified illustration, pretend dollars) |
| Roles | Creator and supporter perspectives | None |
| Risks | "Know before you rely on it" (live contract can't pay out; safeguard; the known gaps) | One sentence and a link to the known limitations |
| Technical | "Under the hood", collapsed | None |
| FAQ, development | FAQ; development progress with stages, owner decisions and RSS | None |
| Design | Shared "Dusk" style, axe 0 at 1280 and 390 (cycle 40 on) | Its own style and web fonts from Google Fonts; listed in A11Y-F with open accessibility issues (`AUDIT_I2.md`) |

## Plan: D leads, nothing is dropped
1. **Opening becomes D's comparison.** The slider and the silent-creator switch become the first section of `/`, restyled in the shared style, with the main page's one-sentence promise above it. The hero's two doors move directly under it.
2. **D's table stays as the second view of the same comparison**, next to the slider, for readers who don't drag.
3. **Everything else on `/` stays, in the same order**, after the comparison: sandbox doors, how it works, the simulator, roles, risks, under the hood, FAQ, development. D's own one-line risk note is replaced by a link to the full risks section, which already says more.
4. **Accuracy carried over:** D's dollar example stays labelled as a simplified illustration; the column "Flow.Sol" stays labelled "next version"; the live contract's limits stay stated next to it (D's current footnote). The handover sentence was corrected in cycle 114 to "the largest holder other than the creator".
5. **Accessibility:** the D comparison is rebuilt with the main page's components, so the A11Y-F issues recorded for the concept don't move to `/`. The slider gets a keyboard path and a text alternative (the table). No external fonts on `/`.
6. **Concept pages stay** at `/concepts/` for comparison (owner record in STATE, "Design freeze").

## Checks for the build stage (I25-2)
- Every section id on `/` today still exists after the change (links from the guides, the RSS and HQ point at `#development`, `#risks`, `#sandbox` and others).
- axe 0 and no overflow at 1280 and 390; 390 px screenshots (D38).
- Every predictive sentence brought over from D is in the prediction inventory with a source (`predictions.test.mjs` reads `/`).
- The page version is raised (MINOR: a changed feature).

## What this plan doesn't decide
- Whether the comparison should use dollars, coins or the project's own currency: D uses dollars "for a musician". Kept as in D; the owner can change it.
- Whether "Typical campaign" should name an all-or-nothing or a keep-it-all model: D says "a simplified, generic all-or-nothing model"; kept.
