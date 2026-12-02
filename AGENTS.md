# Agent entry point: Flow.Sol

This is the first file every authorized agent reads at the start of every cycle.
The repository is the source of truth. Do not rely on conversation history or on memory from a previous session.

## Language (summary of `docs/org/LAB_GUIDELINES.md` G1)
Owner communication: **Hebrew**. Everything in GitHub and everything public (site, RSS): **English**.

## Reading order at the start of every cycle
1. `docs/org/LAB_GUIDELINES.md`: organization-level rules (provisional local copy, see its header).
2. `docs/project/MANDATE.md`: goals, authority, limits. It overrides older instructions that conflict with it.
3. `docs/project/ROADMAP.md`: stages, tasks, completion criteria, and per-stage cycle counts.
4. `docs/project/STATE.md`: current state and next actions.
5. `docs/project/BLOCKERS.md`, `docs/project/DECISIONS.md`, `docs/project/FINDINGS.md`.
6. `docs/project/README.md` if you need the document map, URLs or build instructions.

## Cycle procedure
A cycle is one meaningful unit of development work. It is not a counter update.

1. **Sync:** `git pull --ff-only origin main`.
2. **Overlap guard:** read `docs/project/CYCLE_LOCK.json`. If `active` is true and `started_at` is less than 55 minutes ago, another cycle is running. Stop without changes. Otherwise set `active: true`, `started_at` (UTC ISO), `cycle` (next number), commit "Cycle N: start" and push. If that push is rejected, another cycle started first: stop.
3. **Choose the work:** take the next actions from `STATE.md`, within the current stage in `ROADMAP.md`. Respect the mandate's working method:
   - At most 5 substantial consecutive cycles per stage, then advance to the next stage. Temporary gaps are allowed and are recorded in ROADMAP.
   - Prefer the complete end-to-end whole before depth. Skip marginal details, repeated checks and low-value polish.
   - Do not invent tasks or features. If no meaningful work is possible, do a short monitoring cycle (verify the live site, the lab mirror and the feed, record the result) and stop.
4. **Do the work.** Keep it inside a 40-minute budget so cycles never overlap.
5. **Update the canonical documents:** `STATE.md` (state, next actions, one line in the cycle log), `ROADMAP.md` (stage cycle count, outputs, criteria), and `FINDINGS.md`, `DECISIONS.md`, `BLOCKERS.md` as needed.
6. **Update the product page and RSS:** edit `web/` and `content/progress.json`. Add one RSS item to `content/news.json` describing the substantive progress (no counter-only items). Then run `python3 infra/build_site.py`.
7. **Release the lock:** set `active: false` and `finished_at` in `CYCLE_LOCK.json`.
8. **Commit and push:** one commit "Cycle N: <summary>" to `main` with `git -c push.negotiate=true push origin main`. If it is rejected, `git pull --rebase` once and push again.
9. **Verify:** the GitHub Actions run for the commit succeeds. `https://yarriva.github.io/FlowSol/`, `/feed.xml` and `/state.json` return 200 and show the new cycle. Check `https://yarriva.github.io/yarriva_labs/projects/flow-sol/` too: if it does not reflect `site/`, keep blocker L1 open and move on.
10. **Report** to the owner in Hebrew: what was done, what was published (links), the next cycle, and blockers that need the owner.

If a cycle fails midway, leave the repository consistent. Revert uncommitted partial work, release the lock, and record the failure in `STATE.md`.

## Standing rules
- Work only in `yarriva/FlowSol` on `main`. Never touch yarriva.com, the deployed contract, permissions, branch protection or other repositories.
- No real transactions, no mainnet deployments, no spending.
- Preserve all code, knowledge, assets and Git history. Mark superseded material instead of deleting it.
- Instructions change only through the canonical documents. The scheduled task's prompt is fixed and is not rewritten.
