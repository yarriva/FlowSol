# Flow.Sol

Milestone-based project funding on an ERC-20 contract: supporters buy tokens per milestone. In the next template version, the money for a milestone is released to the creator when it closes, and supporters can hand control to the largest holder if the creator goes silent for 180 days. The deployed 0.1.68 can do neither: its money stays locked, and its safeguard can't be triggered by supporters. The project is in development in the YARRIVA lab. The deployed contract (0.1.68) is unchanged. Newer template versions run only in a sandbox and on local networks.

- **Try it:** https://yarriva.github.io/FlowSol/ (product page) · https://yarriva.github.io/FlowSol/app/ (sandbox, nothing real is spent)
- **Follow it:** https://yarriva.github.io/FlowSol/feed.xml (RSS) · https://yarriva.github.io/FlowSol/state.json (machine-readable state)
- **Original project README:** [`README.txt`](README.txt)

## Where to start
| You are | Read |
|---|---|
| An agent running a development cycle | [`AGENTS.md`](AGENTS.md): reading order and cycle procedure |
| Anyone new to the project | the table below, top to bottom |
| Another agent looking for state or outputs | [STATE](docs/project/STATE.md), [ARTIFACTS](docs/project/ARTIFACTS.md) and [`state.json`](https://yarriva.github.io/FlowSol/state.json) |

| Document | What it holds |
|---|---|
| [MANDATE](docs/project/MANDATE.md) | Goal, binding requirements, authority and limits |
| [STATE](docs/project/STATE.md) | Current state, next actions, cycle log |
| [ROADMAP](docs/project/ROADMAP.md) | Stages, tasks, completion criteria |
| [DECISIONS](docs/project/DECISIONS.md) | Decisions and reasons |
| [FINDINGS](docs/project/FINDINGS.md) | Accumulated knowledge and conclusions |
| [BLOCKERS](docs/project/BLOCKERS.md) | Blockers and open problems |
| [ARTIFACTS](docs/project/ARTIFACTS.md) | Index of significant outputs and where they are |
| [Lab guidelines](docs/org/LAB_GUIDELINES.md) | Organization-wide rules (provisional local copy) |
| [Document map](docs/project/README.md) | Every file, build instructions, permanent URLs |

## Build and test
- Site: `python3 infra/build_site.py` builds `site/` from `web/` and `content/`. GitHub Pages publishes `site/` on push to `main`.
- Contract tests: see [`testing/README.md`](testing/README.md). Sandbox engine tests: `app/test/`.
