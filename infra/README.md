# Flow.Sol: infrastructure experiment

This is an infrastructure experiment only. It is not the product.

## Permanent URLs

| What | URL |
|---|---|
| Status page | https://yarriva.github.io/FlowSol/ |
| RSS 2.0 feed | https://yarriva.github.io/FlowSol/feed.xml |
| Machine-readable state | https://yarriva.github.io/FlowSol/state.json |
| Site root (all published output) | https://yarriva.github.io/FlowSol/ (source: `site/` on `main`) |

## How it works

- `site/state.json` is the source of truth. It is committed to Git, so each run reads the previous state from GitHub.
- `infra/update_site.py` increments the run counter, appends an entry, and regenerates `site/index.html` and `site/feed.xml`.
- `.github/workflows/pages.yml` publishes `site/` to GitHub Pages on every push to `main` that touches `site/`.

## Run protocol (used by the scheduled runs)

0. Read `AGENTS.md` and the canonical project docs it lists, which are the current instructions and state.
1. `git pull --ff-only origin main`
2. `python3 infra/update_site.py --note "<what this run did>" --source scheduled`
3. Commit `site/` and push to `main`.
4. Wait for the "Publish site to GitHub Pages" workflow run for that commit to succeed.
5. Fetch `state.json` and `feed.xml` from the live site and confirm the new run number appears.
6. Append the outcome to the run log in `docs/project/STATE.md`. Record new blockers in `docs/project/BLOCKERS.md`. Commit and push.

## Preservation rules

- Do not delete or rewrite existing contracts, artifacts, deploy data, scripts, tests or Git history.
- Do not change yarriva.com or the deployed contract.
