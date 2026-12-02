# Site build and publishing

- Source: `web/` (page and assets), `content/progress.json` (stages), `content/news.json` (RSS items), and the "Requires owner action" section of `docs/project/BLOCKERS.md`.
- Build: `python3 infra/build_site.py` regenerates `site/` (`index.html`, `assets/`, `feed.xml`, `state.json`). Never edit `site/` by hand.
- Publish: pushing changes under `site/` to `main` triggers `.github/workflows/pages.yml`, which deploys to https://yarriva.github.io/FlowSol/.
- RSS rules: newest item first. GUIDs are permanent and unique (the build fails on duplicates). Never delete history. One item per meaningful cycle, describing substantive progress.

## History
The infrastructure experiment (2026-12-02) used `infra/update_site.py` to publish a status page with a run counter. It was superseded by the development mandate and removed (see DECISIONS D11). It is still available in Git history before the cycle 1 commit. Its RSS items (`flowsol-infra-run-0` … `-3`) are preserved in `content/news.json`.
