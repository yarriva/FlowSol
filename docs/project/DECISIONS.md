# Decision log

Statuses: **Taken** (within authority, implemented) · **Pending owner** · **Resolved** · **Superseded**

| # | Date | Decision | Status | Rationale |
|---|---|---|---|---|
| D1 | 2026-12-02 | Publish via GitHub Actions (`pages.yml`) from `site/`, not from a branch | Taken | Full control over what is published, no Jekyll processing |
| D2 | 2026-12-02 | `site/state.json` is the source of truth for the run counter | Superseded by D12 | Was the infrastructure experiment's state |
| D3 | 2026-12-02 | Whether to set branch protection on `main` or reduce the App's admin permission | Pending owner | MANDATE §7 forbids agents from changing permissions or branch protection. Owner only |
| D4 | 2026-12-02 | How to grant read access to the lab management documents | Resolved | MANDATE §2: a copy will be provided. Do not request permissions or wait for it |
| D5 | 2026-12-02 | Agent entry point `AGENTS.md`. `CLAUDE.md` points to it. Canonical documents in `docs/project/` | Taken | Continuity from documents only |
| D6 | 2026-12-02 | Where to preserve lab-hosted Flow.Sol assets | Resolved | MANDATE §7: assets will be provided later. Until then the product page links them at their lab URLs |
| D7 | 2026-12-02 | Authorization to start the product phase | Resolved | MANDATE issued 2026-12-02 authorizes immediate development |
| D8 | 2026-12-02 | Recurring runs after the experiment | Resolved | MANDATE §9: hourly, no end date, no overlap, within quota |
| D9 | 2026-12-02 | Language policy | Taken (owner instruction) | `docs/org/LAB_GUIDELINES.md` G1 |
| D10 | 2026-12-02 | Approve the Stage 1 conclusions (`FINDINGS.md` S1.7) | **Resolved: approved by the owner** | Approved as the basis for further development, **subject to practical verification of the contract findings in the relevant stages** (Stage 4 tests confirm or refute F1–F6, F12–F16) |
| D11 | 2026-12-02 | Product site architecture: hand-written page in `web/`, stage progress in `content/progress.json`, news in `content/news.json`. `infra/build_site.py` builds `site/` (page, `feed.xml`, `state.json`). The old status-page generator `infra/update_site.py` was removed (it would overwrite the product page). It remains in Git history | Taken | One clear build path. Stage sections and RSS come from data, the page copy is authored |
| D12 | 2026-12-02 | `site/state.json` becomes a machine-readable product state (cycle, stage statuses, updated time) for integrations | Taken | Replaces the experiment's run counter. Feed history is preserved |
| D13 | 2026-12-02 | No-overlap mechanism: `docs/project/CYCLE_LOCK.json` committed at cycle start (push rejection resolves races), 55-minute staleness, 40-minute cycle budget | Taken | The scheduler starts a fresh session per hour. There is no verified platform guarantee against overlap |
| D14 | 2026-12-02 | Template improvements (e.g. F1, F2) go into a **new versioned contract file**. `contracts/flow.sol` (0.1.68, deployed) stays byte-for-byte unchanged | Taken | MANDATE §7: preserve code, do not change the deployed contract |
| D15 | 2026-12-02 | Infrastructure experiment task `trig_01FtZNcHkwk7bZWtKi8Jf4LW` and its supervision check `trig_016HakxU4mtnHh3uMNcvFKVh` are disabled. Replaced by the permanent development task | Taken | MANDATE §9 |
| D16 | 2026-12-02 | Permanent development task `trig_01VdRCKmJ1yizTBSTjnJebr6` ("Flow.Sol development cycle (hourly)"): cron `21 * * * *` UTC, fresh session per run, environment `flowsol` (`env_01ANscXusEn6HHdY9NzwuTR2`), prompt exactly as MANDATE §9, no end date | Taken | MANDATE §9. Overlap is prevented by D13 |
| D17 | 2026-12-02 | Owner directive: no further approvals are needed for reversible work within the mandate. Prefer real product progress over more infrastructure work. Keep the deployed contract (unchangeable) strictly separate from future template versions intended for testing | Taken (owner instruction) | Recorded in MANDATE §11 |
| D18 | 2026-12-02 | **Fast chain** (owner-approved): an interactive cloud session runs cycles back to back, each with the full procedure (lock, work, publish, RSS, verify). The hourly task `trig_01VdRCKmJ1yizTBSTjnJebr6` stays active and unchanged. The lock moved into `infra/cycle_lock.py` (pull, check, commit, push; exit 3 = held, 4 = lost race; on a lost race the script never discards other working-tree changes). Stop rules: no substantive work, quota not `allowed`, or collision risk. No paid extra usage | Taken (owner instruction) | Verified 2026-12-02: a second `acquire` while the lock was held returned exit 3. The lost-race path (exit 4) relies on Git push rejection and was not simulated. Results per cycle are in STATE |
