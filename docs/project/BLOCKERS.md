# Blockers and dependencies

Agents maintain this file. The product page automatically shows the "Requires owner action" section: each line in it starts with `- `, and only that first line is shown.

## Requires owner action
- D3: Branch protection and the App's admin permission on FlowSol are owner-only decisions (agents may not change permissions).

## Pending on other parties (non-blocking)
- HQ1: YARRIVA HQ (being set up by the CEO) is the organization's channel and shared location. When it is available, hand it `docs/org/COLLABORATION.md` as input, tell it that cross-project packages are stored in `yarriva/engineering_exchange` (D34), and merge G7 and G8 into the central guidelines (D33). Nothing in Flow.Sol waits for it.
- D53: The owner may answer three end-state questions for future template versions (ending with a paused milestone, what counts as activity, ending after 180 days; options in `docs/product/END_STATE_OPTIONS.md`). The apps warn about each meanwhile.
- D25: The owner may choose the funds release rule for future template versions (options A, B, C in FUNDS_RULE_OPTIONS.md).
- A11Y-F: Accessibility issues remaining on `/concepts/` (list in `docs/product/AUDIT_I2.md`) wait for the direction choice (D22); the concepts are kept unchanged as alternatives. `/`, the guides and the sandbox were fixed in cycle 40 (axe 0).
- D22: The owner may choose an experience direction (v2 at /, concepts at /concepts/). Development doesn't wait for it.
- L1: The lab page https://yarriva.github.io/yarriva_labs/projects/flow-sol/ does not yet mirror `site/`. Syncing is the lab assistant's responsibility. Links in `site/` are absolute to https://yarriva.github.io/FlowSol/.
- B2: The lab management documents will be provided as a copy (MANDATE §2). Until then, `docs/org/LAB_GUIDELINES.md` is the provisional source.
- A1: Lab media assets for Flow.Sol will be provided later (MANDATE §7). Until then they are linked at their lab URLs.

## Local blockers (stop only the dependent action)
- B6 (resolved in cycle 44, kept for the record): browser tests now run in CI (job `browser` in `tests.yml`) with the runner's preinstalled Chrome through `playwright-core`, no browser download. If the runner image ever drops Chrome, the job fails at "Find the runner's Chrome"; the fallback is `npx playwright-core install chromium` in that job.
- B5: GitHub Actions versions with Node 24 support can't be verified from the environment (the API for `actions/*` repositories isn't enabled for this session). The CI warns that Node 20 is deprecated, but the runner currently forces Node 24 and all workflows pass. Dependent: pinning newer action versions. Not changed blindly, to avoid breaking CI.
- B4: There is no Polygon RPC or explorer host in the `flowsol` environment's network allowlist, so live on-chain state can't be read. Dependent: live-data display, on-chain verification. Workaround: dated lab observations. Adding a host is an environment change that requires owner approval at the time it is proposed.

## Details

### B1: GitHub Pages not enabled. ✅ Resolved 2026-12-02
The owner enabled Pages with source GitHub Actions. Re-running workflows via the API works (verified).

### B3: Tools available to scheduled sessions. ✅ Confirmed and worked around (D24)
- **Result 2026-12-02 09:21 UTC:** the fresh-session scheduled run had no repository (empty `/home/user`) and an invalid `GH_TOKEN`, so it did nothing. Workaround: the hourly task fires into the persistent session that holds the repository.
- **Residual risk:** if that session is archived or can't resume, the hourly cycles stop. Recovery: attach `yarriva/FlowSol` to a routine in the claude.ai UI (owner), or start a new session with the repository selected and recreate the task from it.
- **Evidence:** Creating a scheduled task returned "this trigger stores no MCP connectors". Unknown whether a session started by it receives the repository checkout automatically and the repository tools.
- **Check:** The first scheduled development cycle verifies continuity: repository available, cycle lock acquired, publish verified. Record the result in STATE.
