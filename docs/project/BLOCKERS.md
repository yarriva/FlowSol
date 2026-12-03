# Blockers and dependencies

Agents maintain this file. The product page automatically shows the "Requires owner action" section: each line in it starts with `- `, and only that first line is shown.

## Requires owner action
- D3: Branch protection and the App's admin permission on FlowSol are owner-only decisions (agents may not change permissions).

## Pending on other parties (non-blocking)
- FLOWSOL-R1 to R4 (`content/exchange.json`): review of the agent-exchange proposal (CEO, lab assistant), a central registry of project state URLs (lab assistant), a shared engineering repository for cross-project advisory packages (owner, needs repository creation and permissions), and the central lab guidelines with G7 and G8 (lab assistant). Nothing in Flow.Sol waits for them.
- D25: The owner may choose the funds release rule for future template versions (options A, B, C in FUNDS_RULE_OPTIONS.md).
- A11Y-F: Accessibility fixes on the frozen pages (`/`, guides, `/concepts/`; list in `docs/product/AUDIT_I2.md`) wait for the direction choice (D22) or permission for non-visual fixes. The sandbox app is not affected.
- D22: The owner may choose an experience direction (v2 at /, concepts at /concepts/). Development doesn't wait for it.
- L1: The lab page https://yarriva.github.io/yarriva_labs/projects/flow-sol/ does not yet mirror `site/`. Syncing is the lab assistant's responsibility. Links in `site/` are absolute to https://yarriva.github.io/FlowSol/.
- B2: The lab management documents will be provided as a copy (MANDATE §2). Until then, `docs/org/LAB_GUIDELINES.md` is the provisional source.
- A1: Lab media assets for Flow.Sol will be provided later (MANDATE §7). Until then they are linked at their lab URLs.

## Local blockers (stop only the dependent action)
- B6: Browser end-to-end tests of the sandbox apps can't run in CI without installing a browser there (heavy, and the setup is unverified). Workaround: `app/test/e2e-playground.cjs` runs locally in the agent environment each time the apps change. The engine logic itself is covered in CI by `app/test/engine.test.mjs`.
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
