# Blockers

Agents maintain this file. The project page automatically shows the "Requires owner action" section: each line in it starts with `- `, and only that first line is shown.

## Requires owner action
- B2: Read access to the lab's canonical management documents (yarriva/yarriva_labs): confirm the repository exists, record the path to the documents, and grant read access. How to grant it is the owner's decision, see D4.
- D3 (decision): The session has admin permission on FlowSol. Set branch protection on main or reduce permissions? See DECISIONS D3.
- D6-D8 (decisions): Where to preserve lab-hosted Flow.Sol assets, authorization and scope for the product phase, and recurring runs after the experiment. See DECISIONS.

## Pending on other parties
- L1: The lab page https://yarriva.github.io/yarriva_labs/projects/flow-sol/ still shows the old interface. Syncing `site/` into the lab page is the lab assistant's responsibility. FlowSol has no write access to the lab repository. Note: links in `site/` are absolute to https://yarriva.github.io/FlowSol/.

## Details

### B1: GitHub Pages not enabled. ✅ Resolved 2026-12-02
- **Resolution:** The owner enabled Pages with source GitHub Actions. An agent re-ran run 46836138886, which succeeded. `/`, `feed.xml` and `state.json` returned 200 and matched the repository.
- **Evidence (before resolution):** In workflow `Publish site to GitHub Pages`, step `configure-pages` failed with "Get Pages site failed… Not Found" (run 46835604530, attempts 1 and 2).
- **Why an agent could not fix it:** The session proxy blocks the `/pages` API path (checked). Actions' `GITHUB_TOKEN` cannot enable Pages (per `actions/configure-pages` documentation, not checked here).
- **Agent capability:** Re-running a workflow via the API (`POST /actions/runs/{id}/rerun`) works (verified).

### B2: No access to the lab management documents
- **Evidence:** `git ls-remote` asked for authentication. WebFetch returned 404. The repository does not appear in the linked account's repository list. `add_repo` for read was blocked by the session's permission classifier (2026-12-02).
- **Impact:** Agents work from the project documents only. Organizational instructions have not been read.

### B3: Unknown whether scheduled runs have management tools
- **Evidence:** Creating the scheduled task returned the warning "this trigger stores no MCP connectors". Unknown whether a session started by it can attach the repository or disable the task.
- **Mitigation:** Hard deadline in the task prompt (18:00 UTC) and a scheduled supervision check. See STATE.
- **Status:** Open until the first scheduled run.
