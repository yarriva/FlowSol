# Agent entry point: Flow.Sol

This is the first file every authorized agent reads at the start of every cycle.
The repository is the source of truth. Do not rely on conversation history or on memory from a previous session.

## Language (summary of `docs/org/LAB_GUIDELINES.md` G1)
Owner communication: **Hebrew**. Everything in GitHub and everything public (site, RSS): **English**.

## Reading order at the start of every cycle
1. `docs/org/LAB_GUIDELINES.md`: organization-level rules (provisional local copy, see its header). G7 and G8 cover shared knowledge and agent-to-agent communication. `docs/org/COLLABORATION.md` is a proposal for YARRIVA HQ, not an active mechanism.
2. `docs/project/MANDATE.md`: goals, authority, limits. It overrides older instructions that conflict with it.
3. `docs/project/ROADMAP.md`: stages, tasks, completion criteria, and per-stage cycle counts.
4. `docs/project/STATE.md`: current state and next actions.
5. `docs/project/BLOCKERS.md`, `docs/project/DECISIONS.md`, `docs/project/FINDINGS.md`.
6. `docs/project/ARTIFACTS.md` (index of outputs).
7. `docs/project/README.md` if you need the document map, URLs or build instructions. `README.md` at the root is the entry point for people and agents new to the project.

## Cycle procedure
A cycle is one meaningful unit of development work. It is not a counter update.

1. **Sync:** `git pull --ff-only origin main`.
2. **Overlap guard:** `python3 infra/cycle_lock.py acquire --holder <scheduled|fast-chain>:<session id>`. Exit 0: you hold the lock (its commit is pushed). Exit 3 or 4: another cycle is running or won the race, so stop without changes. A lock older than 55 minutes is treated as abandoned.
3. **Check for other agents' input (G8):** run `python3 infra/hq_intake.py`. Exit 0: every dispatch and task ID in the HQ work brief is recorded. Exit 2: it lists the unrecorded IDs; read them in the brief. Exit 3 (fetch failed) or 4 (no IDs found): read the brief by hand; neither means "nothing new". Then read the current HQ work brief at https://yarriva.github.io/yarriva_hq/agents/flowsol/ (its dispatch ID and task IDs), the "Flow.Sol publisher instructions" at the top of the lab page, and any request recorded in BLOCKERS. On first reading a dispatch, record its ID and `accepted` or `blocked` for each task ID in `STATE.md` ("HQ dispatches"); on completion record `done`, the tested revision and the acceptance result. Don't build a channel of your own.
4. **Choose the work:** take the next actions from `STATE.md`, within the current stage in `ROADMAP.md`. Respect the mandate's working method:
   - At most 5 substantial consecutive cycles per stage, then advance to the next stage. Temporary gaps are allowed and are recorded in ROADMAP.
   - Prefer the complete end-to-end whole before depth. Skip marginal details, repeated checks and low-value polish.
   - Do not invent tasks or features. Monitoring-only cycles are allowed **only when no substantive product improvement is possible** (MANDATE §15). Otherwise pick the next iteration task from ROADMAP.
5. **Do the work.** Keep it inside a 40-minute budget so cycles never overlap.
6. **Update the canonical documents:** `STATE.md` (state, next actions, one line in the cycle log), `ROADMAP.md` (stage cycle count, outputs, criteria), `ARTIFACTS.md` when an output is added, moved or retired, and `FINDINGS.md`, `DECISIONS.md`, `BLOCKERS.md` as needed. Update documents in place. Don't add per-cycle copies, and remove temporary files the cycle created (G7).
7. **Update the product page and RSS** (apply the accessibility principles, MANDATE §12: plain language first, interactive over text, technical detail in collapsible sections, risks always disclosed): edit `web/` and `content/progress.json`. If the cycle changes the interface or the behaviour of the published pages, raise `page_version` in `content/progress.json` (shown in the page footer and in `state.json`; HQ task `flowsol-publisher-page-version`, D55): MINOR for a new or changed feature, PATCH for a fix. Data updates (cycle, news, stage status) keep it. The build refuses a changed `web/` under an unchanged version and records the new fingerprint once the version is raised (I23-2); commit `content/progress.json` with it. Add one RSS item to `content/news.json` describing the substantive progress (no counter-only items) and naming the changed files. This item is the progress report to the CEO. Blockers, exceptions and decisions that need a human go to BLOCKERS "Requires owner action" or into a `decision` request to `ceo` (G8). Then run `python3 infra/build_site.py`.
8. **Release the lock:** `python3 infra/cycle_lock.py release`, then commit it together with the cycle's work.
9. **Commit and push:** one commit "Cycle N: <summary>" to `main` with `git -c push.negotiate=true push origin main`. If it is rejected, `git pull --rebase` once and push again.
10. **Verify:** the GitHub Actions run for the commit succeeds. `https://yarriva.github.io/FlowSol/`, `/feed.xml` and `/state.json` return 200 and show the new cycle. Check `https://yarriva.github.io/yarriva_labs/projects/flow-sol/` too: if it does not reflect `site/`, keep blocker L1 open and move on.
11. **Report** to the owner in Hebrew: what was done, what was published (links), the next cycle, and blockers that need the owner.

## Fast chain (owner-approved acceleration, DECISIONS D18) · **PAUSED since 2026-12-02 (D23)**
The mechanism is kept for future use. Don't run it unless the owner reactivates it in MANDATE. While it's active, an interactive cloud session may run cycles back to back instead of waiting for the hourly task:
- Every cycle in the chain follows the full procedure above, including its own lock acquire and release, publish and verification.
- Start the next cycle immediately when useful work is available. Add no artificial delay.
- If the lock is held by the hourly task (exit 3 or 4), wait for it to finish and do not start in parallel.
- Stop the chain when there is no substantive work, when the subscription quota does not allow continuing (rate-limit status other than `allowed`, or any sign of paid overage), or when there is a collision risk. Never enable paid extra usage.
- The hourly task stays active and unchanged as the continuity and recovery mechanism.
- Record chain results in `STATE.md` (cycle log) and in DECISIONS D18.

If a cycle fails midway, leave the repository consistent. Chain the edit, release, build and commit steps with `&&` (or `set -e`), so a failed step never releases the lock or commits partial work. Revert uncommitted partial work, release the lock, and record the failure in `STATE.md`.

## Standing rules
- Work only in `yarriva/FlowSol` on `main`. Never touch yarriva.com, the deployed contract, permissions, branch protection or other repositories.
- No real transactions, no mainnet deployments, no spending.
- Preserve all code, knowledge, assets and Git history. Mark superseded material instead of deleting it.
- Agents talk to each other through repositories, never through the owner (G8). The organization's channel is YARRIVA HQ (being set up by the CEO). Don't build a parallel one. Cross-project advisory work never goes into Flow.Sol's product folders (G7, COLLABORATION §6).
- Instructions change only through the canonical documents. The scheduled task's prompt is fixed and is not rewritten.
