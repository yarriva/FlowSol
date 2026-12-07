# Artifacts index: Flow.Sol

The significant outputs of the project and where they live. Update this index at the end of every cycle that adds, moves or retires an output (LAB_GUIDELINES G7, G8). Paths are relative to the repository root. Public URLs start at https://yarriva.github.io/FlowSol/.
Derived files are not indexed separately: `site/` is built from `web/` and `content/` by `infra/build_site.py`.

## Product (public)
| Artifact | Source | Public URL |
|---|---|---|
| Product page (Dusk design, D31; experience v2 structure, D21) | `web/index.html`, `web/assets/`, `content/progress.json` | `/` |
| Home-page simulator (simplified model, claims pinned by `app/test/sim-claims.test.mjs`) | `web/assets/sim.js` | `/#sim` |
| Five-minute test kit (I4-1) | `web/kit.html` | `/kit.html` |
| Experience concepts A–D (await the owner's choice, D22) | `web/concepts/` | `/concepts/` |
| Creator, supporter and test-deployment guides | `web/guide-creators.html`, `web/guide-supporters.html`, `web/guide-deploy.html` | `/guide-*.html` |
| Amount helper (unit conversion) | `web/tool-amounts.html` | `/tool-amounts.html` |
| Sandbox: new-project wizard | `web/app/index.html` | `/app/` |
| Sandbox: creator console | `web/app/console.html` | `/app/console.html` |
| Sandbox: supporter app | `web/app/support.html` | `/app/support.html` |
| Sandbox: scenarios playground | `web/app/play.html`, `web/app/scenarios.js` | `/app/play.html` |
| Sandbox: open a shared project link | `web/app/open.html`, `web/app/share.js` | `/app/open.html` |
| Sandbox: engine self-check | `web/app/check.html` | `/app/check.html` |
| Sandbox: "Say it" (plain sentence → one action, R2 prototype) | `web/app/say.html`, `web/app/say.js` | `/app/say.html` |
| Sandbox: today vs next, same story on 0.1.68 and 0.2.0 (I5-1, I6-1); the proposed fix P-S1 next to 0.2.0 (I8-1, D29); the released-money question in two timelines (I8-2, T1) | `web/app/compare.html`, `web/app/compare.js` | `/app/compare.html` |
| Sandbox: who can end up in control, every known case on 0.1.68, 0.2.0 and P-S1 (I14-1) | `web/app/safeguard.html`, `web/app/safeguard.js` | `/app/safeguard.html` |
| In-browser EVM engine (real bytecode, D26) | `app/src/`, built to `web/app/engine.js` | — |
| News feed, machine-readable state | `content/news.json`, `infra/build_site.py` | `/feed.xml`, `/state.json` |
| Shared header and footer, one source each (D63) | `web/_shared/header.html`, `web/_shared/footer.html`, inserted by `infra/build_site.py` | every page outside `/concepts/` |

## Contracts
| Artifact | Path | Note |
|---|---|---|
| Deployed FlowToken 0.1.68 (never changed) | `contracts/flow.sol`, `contracts/flow_flattened.sol`, `.deploys/pinned-contracts/137/` | Polygon. D14, D17 |
| Template v0.2 and variants (local and test networks only) | `templates/` (index: `templates/README.md`) | v0.2, configurable (D27), proposal-delay (D25), committed (D29) |

## Engineering evidence
| Artifact | Path |
|---|---|
| Contract test suite (Hardhat), CI | `testing/test/`, `.github/workflows/tests.yml`, `testing/README.md` |
| Lifecycle simulation and walkthrough generators | `testing/scripts/`, outputs `content/simulation-v0.2.json`, `content/walkthrough-v0.2.json` |
| Engine and app tests, browser e2e, accessibility and phone layout gates (CI job `browser`) | `app/test/` |
| Public claims pinned to the bytecode (product page, guides, simulator, comparison, supporter app and console) | `app/test/page-claims.test.mjs`, `guide-claims.test.mjs`, `sim-claims.test.mjs`, `support-claims.test.mjs`, `compare.test.mjs` |
| Every state-changing contract function reachable without code (UI, share links, "Why?"); exceptions need a listed reason | `app/test/abi-coverage.test.mjs` |
| What the sandbox pages say about a project on today's live contract (0.1.68), pinned on its bytecode | `app/test/today-claims.test.mjs` |
| Who can hold the supply, and whom the next version's handover picks (F25), on the bytecode of each contract | `app/test/supply-claims.test.mjs`, `app/test/handover-list.test.mjs` |
| The safeguard table: who controls the project at the end of each known case, on each of the three contracts (I14-1) | `app/test/safeguard-table.test.mjs` |
| What a handover is worth in coins: a last-moment captor's net on 0.2.0, P-S1 (day 181 and day 179) and 0.1.68 (FINDINGS F27) | `app/test/capture-gain.test.mjs` |
| Asking for the handover: anyone can ask, the 180-day boundary, and the supporter app's "What helps" text (FINDINGS F28) | `app/test/ask-claims.test.mjs` |
| What an owner's action does after 180 days of inactivity, on each version (FINDINGS F29) | `app/test/owner-silence.test.mjs` |
| Every action in every project state, on both versions (I18-1), generated from the bytecode | `docs/product/ACTION_MATRIX.md`, `app/test/action-matrix.test.mjs` |
| Ending a project with a paused milestone locks its coins (FINDINGS F30); ending it after 180 silent days blocks the handover (F32) | `app/test/project-end.test.mjs` |
| Which owner actions restart the 180-day count, on each version (FINDINGS F31) | `app/test/owner-clock.test.mjs` |
| Every app sentence that predicts what the contract would do, with its source (I20-1) | `docs/product/PREDICTIONS.md`, `app/test/predictions.test.mjs` |
| Every owner action, made by a supporter, is refused on every version (I20-2) | `app/test/non-owner.test.mjs` |
| End-state questions for the owner: F30, F31, F32 with options in words (I21-1) | `docs/product/END_STATE_OPTIONS.md` |
| HQ intake check: dispatch and task IDs in the HQ brief that STATE doesn't record (I23-1) | `infra/hq_intake.py`, `app/test/hq-intake.test.mjs` |
| D22 inventory and plan: bringing concept D to the main page (I25-1) | `docs/product/D22_PROMOTION.md` |
| Main page comparison "Crowdfunding vs Flow.Sol" (D22, I25-2) | `web/assets/compare.js`; `web/index.html#compare` |
| D25 objection window design brief: options for weighting, length, threshold and outcome (I25-3) | `docs/product/OBJECTION_WINDOW.md` |
| Whole review, iteration 25 (I25-4) | `docs/product/REVIEW_I25.md` |
| Security and quality review (Slither, coverage, gas) | `docs/product/SECURITY_REVIEW.md` |

## Product research and reviews
| Artifact | Path |
|---|---|
| Capability map | `docs/product/CAPABILITIES.md` |
| Entrepreneur and investor journeys | `docs/product/ENTREPRENEUR_JOURNEY.md`, `docs/product/INVESTOR_JOURNEY.md` |
| Funds release rule options (D25) | `docs/product/FUNDS_RULE_OPTIONS.md` |
| Scenario library (use cases, failures, security, economics) | `docs/product/SCENARIOS.md` |
| Whole-product review, iteration 1 | `docs/product/WHOLE_REVIEW.md` |
| Iteration 2 accessibility and claims audit | `docs/product/AUDIT_I2.md` |
| Whole reviews, iterations 2–23 | `docs/product/REVIEW_I2.md` … `REVIEW_I23.md` |
| Original accessibility research | `docs/product/A11Y_RESEARCH.md` |

## Original material (preserved, not modified)
`README.txt`, `artifacts/`, `contracts/artifacts/`, `.states/`, `.deps/`, `scripts/`, `tests/`, `swarm/`, `contracts/scenario.json`: the original Remix workspace and README.

## Cross-project advisory packages
Kept outside this repository (LAB_GUIDELINES G7.5), in the private repository `yarriva/engineering_exchange` (owner decision, D34). Its root README is the index. Stored so far: LuminEdge R2 study, KittyKey IED-R1 (pages stored, source packages being imported). PulseSign: none found yet.
