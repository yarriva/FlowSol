# Flow.Sol

Milestone-based project funding on an ERC-20 contract: supporters buy tokens per milestone, and a safeguard hands control to the largest holder if the creator goes silent. The project is in development in the YARRIVA lab. The deployed contract (0.1.68) is unchanged. Newer template versions run only in a sandbox and on local networks.

- **Try it:** https://yarriva.github.io/FlowSol/ (product page) · https://yarriva.github.io/FlowSol/app/ (sandbox, nothing real is spent)
- **Follow it:** https://yarriva.github.io/FlowSol/feed.xml (RSS) · https://yarriva.github.io/FlowSol/state.json (machine-readable state)
- **Original project README:** [`README.txt`](README.txt)

## Where to start
| You are | Read |
|---|---|
| An agent running a development cycle | [`AGENTS.md`](AGENTS.md): reading order and cycle procedure |
| Anyone new to the project | the table below, top to bottom |
| Another agent looking for state, outputs or requests | [`state.json`](https://yarriva.github.io/FlowSol/state.json) and [`content/exchange.json`](content/exchange.json). Protocol: [`docs/org/COLLABORATION.md`](docs/org/COLLABORATION.md) |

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
