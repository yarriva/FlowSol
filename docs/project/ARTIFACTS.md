# Artifacts index: Flow.Sol

The significant outputs of the project and where they live. Update this index at the end of every cycle that adds, moves or retires an output (LAB_GUIDELINES G7, G8). Paths are relative to the repository root. Public URLs start at https://yarriva.github.io/FlowSol/.
Derived files are not indexed separately: `site/` is built from `web/` and `content/` by `infra/build_site.py`.

## Product (public)
| Artifact | Source | Public URL |
|---|---|---|
| Product page (experience v2, design frozen, D21) | `web/index.html`, `content/progress.json` | `/` |
| Experience concepts A–D (await the owner's choice, D22) | `web/concepts/` | `/concepts/` |
| Creator, supporter and test-deployment guides | `web/guide-creators.html`, `web/guide-supporters.html`, `web/guide-deploy.html` | `/guide-*.html` |
| Amount helper (unit conversion) | `web/tool-amounts.html` | `/tool-amounts.html` |
| Sandbox: new-project wizard | `web/app/index.html` | `/app/` |
| Sandbox: creator console | `web/app/console.html` | `/app/console.html` |
| Sandbox: supporter app | `web/app/support.html` | `/app/support.html` |
| Sandbox: scenarios playground | `web/app/play.html`, `web/app/scenarios.js` | `/app/play.html` |
| Sandbox: open a shared project link | `web/app/open.html`, `web/app/share.js` | `/app/open.html` |
| Sandbox: engine self-check | `web/app/check.html` | `/app/check.html` |
| In-browser EVM engine (real bytecode, D26) | `app/src/`, built to `web/app/engine.js` | — |
| News feed, machine-readable state | `content/news.json`, `infra/build_site.py` | `/feed.xml`, `/state.json` |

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
| Engine and app tests, local browser e2e | `app/test/` |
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
| Original accessibility research | `docs/product/A11Y_RESEARCH.md` |

## Original material (preserved, not modified)
`README.txt`, `artifacts/`, `contracts/artifacts/`, `.states/`, `.deps/`, `scripts/`, `tests/`, `swarm/`, `contracts/scenario.json`: the original Remix workspace and README.

## Cross-project advisory packages
Kept outside this repository (LAB_GUIDELINES G7.5), in the private repository `yarriva/engineering_exchange` (owner decision, D34). Its root README is the index. Stored so far: LuminEdge R2 study, KittyKey IED-R1 (pages stored, source packages being imported). PulseSign: none found yet.
