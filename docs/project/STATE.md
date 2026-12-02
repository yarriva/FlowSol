# Current state

**Phase:** Infrastructure experiment. No product development.
**Updated:** 2026-12-02

## What exists
- `.github/workflows/pages.yml`: publishes `site/` to Pages on every push to main that touches `site/`.
- `infra/update_site.py`: increments the counter and generates `site/index.html` and `site/feed.xml` from `site/state.json`. The page also shows the "Requires owner action" section from `BLOCKERS.md`.
- Canonical documents: `AGENTS.md`, `docs/project/`.
- Scheduled task `trig_01FtZNcHkwk7bZWtKi8Jf4LW` ("FlowSol infra experiment (3 hourly runs)"): every hour at minute 48, environment `flowsol`, a new session per run. Stops after 3 entries with `source: scheduled`, or at 2026-12-02T18:00Z.
- One-time supervision check at 2026-12-02T11:20Z (`trig_016HakxU4mtnHh3uMNcvFKVh`).

## Experiment status
| Requirement | Status |
|---|---|
| 1. Pages | ✅ Enabled (GitHub Actions) |
| 2. Page | ✅ Live at https://yarriva.github.io/FlowSol/ |
| 3. RSS | ✅ Live, well-formed |
| 4. Automatic publish | ✅ Push of `4655269` triggered run 46837194036 (success). Live site showed run=2 |
| 5. Network verification | ✅ index, feed.xml and state.json return 200 and match the repository |
| Lab page integration | ⛔ Not yet. Lab assistant's responsibility (L1) |
| 6–9. Scheduled runs | Configured. No run has executed yet |

## Next step
- The next scheduled run (minute 48, UTC) performs a normal run: read the state, increment the counter, publish and verify.
- After 3 successful runs: disable the task, update this file and report via RSS.

## Run log
Entries before the language policy (D9) were written in Hebrew and were translated here.

| Time (UTC) | Source | Result |
|---|---|---|
| 2026-12-02 07:47 | setup | Run 0: page, RSS and workflow created. Publication failed (B1) |
| 2026-12-02 07:51 | agent | Run 1: canonical documents and `AGENTS.md` created. Page shows owner actions |
| 2026-12-02 07:58 | agent | Owner enabled Pages. Rerun of 46836138886 succeeded. Live site verified (run=1) |
| 2026-12-02 07:59 | agent | Run 2: B1 marked resolved, L1 added. Used to test automatic publish after push |
| 2026-12-02 ~08:05 | agent | Automatic publish after push verified: run 46837194036 succeeded. Site, RSS and state show run=2 |
| 2026-12-02 | agent | Run 3: language policy (D9). Documents, page and RSS converted to English |
