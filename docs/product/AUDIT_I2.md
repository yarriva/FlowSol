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

## Claim-by-claim audit (cycle 37)
Scope: the visible text of `/`, the creator, supporter and deploy guides, and the amount helper (443 text lines extracted from the built site). Every factual claim was matched to a test, a finding or a source. The stage history on `/` is dated per stage and was checked only for internal consistency.

| Claim (where) | Basis | Verdict |
|---|---|---|
| Money stays locked in the live contract; only sub-unit rounding is returned (`/`, guides) | `deployed-0.1.68.test.js` F1, F21 | ✅ |
| Supporters can't trigger the live safeguard; the holder list ignores transfers (`/`, supporter guide) | F2, F3 tests | ✅ |
| Buying continues while paused; several milestones open, purchases go to the earliest; no supply check; "sold" includes unsold on close (`/`, supporter guide) | F16, F18, F19, F4 tests | ✅ |
| About 18 tokens per purchase (50 coins at 2.72) (`/`, guides) | 50 / 2.72 = 18.38; `MAX_ETH_PER_TX = 50 ether` | ✅ |
| The template's minimum price is 0.85 and the purchase limit 50 (amount helper) | `MIN_TOKEN_PRICE_POL`, `MAX_ETH_PER_TX` in both sources | ✅ |
| The published source compiles to the live bytecode (`/`) | Provenance test, cycle 4 | ✅ |
| Dated balance at block 97,492,642 (`/`) | Lab observation, labeled as not live | ✅ (dated) |
| Next version: release per milestone, completion, supply check, one open milestone, no buying while paused, takeover by anyone, refunds via call (`/`, guides) | `template-v0.2.test.js` | ✅ |
| The safeguard can be captured (`/`, supporter guide) | `scenarios.test.js` S1, S2 | ✅ (added cycle 36) |
| "Buying is cheaper than today; a transfer to a new holder costs about twice; the extra cost was cut almost in half" (`/`) | `gas-compare.test.js`: first buy 159,804 vs 198,974; transfer to a new holder 110,184 vs 51,592 (2.1×); 197k to 108k (−45%) | ✅ now guarded by a test |
| "Tests and the scanner run on every change, for both versions" (`/`) | `.github/workflows/tests.yml` | ❌ **Template-only changes didn't trigger the workflow.** Fixed: `templates/**` added |
| Tokens can be traded on an exchange (`/`, supporter guide) | QuickSwap FLW/USDC pool linked from the source site (FINDINGS S1) | ✅ (source, not re-checked live: B4) |
| Live values on the source site's live panel (supporter guide) | CAPABILITIES (live data panel on yarriva.com) | ✅ (source) |
| Goerli and Mumbai are retired; use Amoy or Sepolia (guides) | General knowledge, not verifiable from the environment | ⚠️ The deploy guide already says to check official documentation |
| "About 20 minutes" for the first test deployment (deploy guide) | An estimate, not measured | ⚠️ Unmeasured estimate. Kept, because "about" marks it |
| "Creators today need Remix" (FAQ on `/`) | True for real deployment, but incomplete since the sandbox exists | ✏️ Updated: links to the sandbox |
| My own S7 note: "about 167k gas per purchase" (SCENARIOS, FINDINGS) | `gas-compare.test.js` | ❌ Overstated (true only for the first purchase). Corrected |

## Not done
- Listening tests with a real screen reader.
- Automated a11y checks in CI (B6: no browser in CI).

## Browser gate in CI (cycle 44)
`app/test/a11y-browser.cjs` (axe 4.14.1, WCAG 2.1 A/AA and best practice) now runs in CI on `/`, the four guide pages and the five sandbox pages at 1280 and 390, with every `<details>` opened, and also fails on horizontal overflow and page errors. On its first run it found three issues that the earlier local checks missed, because those didn't open `<details>` or check overflow on the guides:
- `heading-order` on `/`: recorded-run titles were `<h4>` directly under an `<h2>` (since iteration 1). Now `<h3>`, same look.
- Horizontal overflow of the creator guide on a phone, **introduced in cycle 41**: the new "try it" buttons don't wrap, and the steps grid used `1fr`, which grows to its widest content. Buttons now wrap, the grid uses `minmax(0, 1fr)`.
- The same guide's settings table was wider than a phone screen. It now uses a fixed layout with hyphenation below 480 px.
