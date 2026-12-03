# Document map: Flow.Sol

The repository is the source of truth. Start at `/AGENTS.md`.

## Organization level
| File | Content |
|---|---|
| `docs/org/LAB_GUIDELINES.md` | Organization-wide rules (language, continuity, communication, honesty, discipline, resources, shared knowledge G7, agent communication G8). Provisional local copy until the central lab documents are synced |
| `docs/org/COLLABORATION.md` | Agent exchange mechanism (proposal v0): what each project publishes, requests between agents, peer check, reporting to the CEO, cross-project advisory packages |

## Project level (`docs/project/`)
| File | Content |
|---|---|
| `MANDATE.md` | Goals, authority, limits, working method, recurring operation. History of superseded instructions |
| `ROADMAP.md` | Stages, tasks, outputs, completion criteria, cycle counts. Flow.Sol's original milestones |
| `STATE.md` | Current state, next actions, cycle log |
| `DECISIONS.md` | Management decisions |
| `BLOCKERS.md` | Blockers and dependencies. The page shows "Requires owner action" |
| `FINDINGS.md` | Findings and conclusions per stage, and infrastructure facts |
| `ARTIFACTS.md` | Index of significant outputs and where they live |
| `CYCLE_LOCK.json` | Overlap guard for cycles |

## Product and site
| Path | Content |
|---|---|
| `web/` | Hand-written product page source (`index.html`, `assets/`) |
| `content/progress.json` | Stage progress shown on the page (mirror of ROADMAP) |
| `content/exchange.json` | Peers and requests to other agents, published in `state.json` (COLLABORATION §2) |
| `infra/peer_check.py` | Start-of-cycle check of other agents' published state and requests |
| `content/news.json` | RSS items, newest first. Never delete or renumber items (GUIDs are permanent) |
| `infra/build_site.py` | Builds `site/` from `web/` and `content/`: `index.html`, `feed.xml`, `state.json`. Run `python3 infra/build_site.py` |
| `.github/workflows/pages.yml` | Publishes `site/` to GitHub Pages on push to main |
| `site/` | Build output. Do not edit by hand |

## Original project material (preserved, do not modify)
| Path | Content |
|---|---|
| `README.txt` | Original project README. The entry point is now `README.md`, which links to it |
| `contracts/flow.sol`, `contracts/flow_flattened.sol` | Deployed FlowToken 0.1.68 source |
| `contracts/artifacts/`, `artifacts/` | Remix build artifacts |
| `.deploys/pinned-contracts/137/` | Deployment record (Polygon) |
| `.states/`, `contracts/scenario.json`, `scripts/`, `tests/`, `swarm/`, `.deps/` | Remix workspace data |

## Sources of instructions
| Source | Type | Access |
|---|---|---|
| Lab canonical management documents (`yarriva/yarriva_labs`) | Organizational | A copy will be provided. Provisional: `docs/org/LAB_GUIDELINES.md` |
| CEO mandate | Project | `docs/project/MANDATE.md` |
| https://yarriva.com/Projects/FlowSol/ | Primary knowledge source. Must not be changed | Readable |
| https://yarriva.github.io/yarriva_labs/projects/flow-sol/ | Lab page, to be replaced by the mirror of `site/` | Readable |

## Permanent URLs
| What | URL |
|---|---|
| Product page | https://yarriva.github.io/FlowSol/ |
| RSS | https://yarriva.github.io/FlowSol/feed.xml |
| State (JSON) | https://yarriva.github.io/FlowSol/state.json |
| Canonical lab URL (mirror, lab assistant) | https://yarriva.github.io/yarriva_labs/projects/flow-sol/ |
