# Iteration 2 self-critique: accessibility and claims audit (I2-7)

Cycle 36 (2026-12-03). Method: axe-core 4 (WCAG 2.0/2.1 A and AA plus best practice) in Chromium via Playwright, at 1280 px and 390 px, on the built site served locally. Plus scripted keyboard-only runs. A real screen reader was **not** used (none is available in the environment). The live-region behavior was checked by reading the DOM, not by listening.

## Sandbox app (`/app/`): fixed this cycle
| Issue (axe or manual) | Where | Fix |
|---|---|---|
| **White text on a light background** (contrast 1.07:1): the "where the money is" figures were practically invisible. A shared style (dark panel, white text) collided with the page's light rows | Supporter app | The panel uses dark text on light rows |
| Contrast 4.36:1 on the "closed" chip | Creator console | A darker green (#237032) |
| A scrollable activity list that can't be reached by keyboard | Creator console | `tabindex="0"` and a label |
| The lab banner is outside any landmark | All 5 app pages | `<aside aria-label="Lab notice">` |
| **Focus lost after every action** (manual keyboard run): each re-render put focus back on the page body, so a keyboard user started again from the top | Console, supporter app | `web/app/a11y.js`: focus returns to the same control, or to the status message |
| **Status messages possibly not announced**: the `aria-live` region was recreated with its text on every render | Console, supporter app | One persistent `role="status"` region, filled after each render (the same text is announced again on repeat) |

**Result:** 0 axe violations on all 5 app pages at both widths, no horizontal overflow, and no script errors. Keyboard: the scenario launcher, a supporter purchase (focus stays on "Buy") and the five-step wizard (focus moves to the next step's first field) all work without a mouse. Open: on the wizard's last step, focus lands on "Back" rather than on the step's heading (minor).

## Claims: fixed this cycle
- **"The real contract"** in the sandbox could be read as the contract live on Polygon. The sandbox runs the template 0.2 code (configurable variant). The banners, the launcher and the creation message now say so.
- The supporter app said *"In the next version the holder list follows transfers"* inside a sandbox that already **is** the next version. Corrected.
- **Undisclosed gap F22:** the product page and supporter guide described the next version's safeguard without saying it can be captured (S1, S2). A factual correction was added to both (allowed under the design freeze), with a link to `SCENARIOS.md`.
- Cycle 35 had already corrected the wizard's price-floor hint (it overstated the protection).

## Frozen pages (`/`, guides, `/concepts/`): recorded, not changed
The design freeze (D21, MANDATE §13–14) allows only factual corrections on these pages, so these accessibility issues are held for the owner's direction choice (D22), or for explicit permission to make non-visual fixes:
| Page | Issues (axe, 1280 px) |
|---|---|
| `/` | 16 milestone chips below 4.5:1 contrast · banner outside a landmark |
| Guides and the amount helper | Banner outside a landmark |
| `/concepts/` | 16 tags below contrast · empty table header · no `main` landmark · notes outside landmarks · at 390 px, a scrollable table that can't be reached by keyboard |
| Concept A | A focusable element inside `aria-hidden` (serious) · 2 tags below contrast |
| Concept B | No `main` landmark · notes outside landmarks |
| Concept C | The close button below contrast (3 nodes) |
| Concept D | Low-contrast card label · empty table header · no `main` landmark |

## Not done
- A systematic claim-by-claim audit of every page against tests (only the sandbox, safeguard and price-floor claims were checked this cycle).
- Listening tests with a real screen reader.
- Automated a11y checks in CI (B6: no browser in CI).
