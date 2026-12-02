# Current state

**Phase:** Product development under the mandate of 2026-12-02.
**Current stage:** 1 done, awaiting owner approval (D10). Meanwhile reversible work in Stage 2 (capability map) and Stage 3 (product page).
**Last cycle:** 1 (2026-12-02).

## Live outputs
- Product page v1: https://yarriva.github.io/FlowSol/
- RSS: https://yarriva.github.io/FlowSol/feed.xml
- State: https://yarriva.github.io/FlowSol/state.json
- Lab mirror: https://yarriva.github.io/yarriva_labs/projects/flow-sol/ (not mirroring yet, L1)

## Recurring operation
- Permanent development task: hourly, fresh session per run, environment `flowsol`. The prompt is fixed (MANDATE §9). ID `trig_01VdRCKmJ1yizTBSTjnJebr6`, minute 21 of every hour UTC (D16).
- Experiment tasks are disabled (D15).

## Next actions (in order)
1. **Continuity check (first scheduled cycle):** confirm that the scheduled session has the repository, acquires the cycle lock, publishes and verifies. Record the result here and close or update B3.
2. **Stage 2 (cycles 1–3 of max 5):** write `docs/product/CAPABILITIES.md`. List every public and external function and every source-site guide step, with role, lifecycle step and status (works / partial / missing), linked to FINDINGS. Then update the page's Capabilities section from it.
3. **Stage 3:** fill page gaps: a FAQ built only from source facts, mobile and accessibility pass, link the lab media assets by name.
4. **Stage 4 preparation (reversible):** check whether a Solidity toolchain (e.g. solc via npm `solc` package) installs within the environment's allowed package registries. Compile the unchanged 0.1.68 source locally. No network deployment.

## Cycle log
| Cycle | Date (UTC) | Summary |
|---|---|---|
| — | 2026-12-02 07:47–08:13 | Infrastructure experiment: Pages, RSS, state, auto-publish verified (runs 0–3). Superseded |
| 1 | 2026-12-02 | Mandate recorded. Canonical docs restructured (org vs project, ROADMAP, cycle procedure, lock). Stage 1 study completed (FINDINGS S1). Product page v1 built from `web/` and `content/` and published. Experiment tasks replaced by the hourly development task |
