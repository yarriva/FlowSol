# Current state

**Phase:** Product development under the mandate of 2026-12-02.
**Current stage:** 6 (investor flow). Stages 1–5 done (2, 3 and 5 with recorded gaps).
**Last cycle:** 7 (2026-12-02). Fast chain active in session `session_014A87J9Q4pbAjxDKRFqbXn4` (D18).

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
2. **Stage 3:** done except a review pass after Stage 4 results (cycle 1 of max 5 used).
3. **Stage 6 (cycle 1 of max 5):** write `docs/product/INVESTOR_JOURNEY.md` (check terms, buy, hold, follow, protection), today vs. target. Extend the template, test-first, with the investor fixes: F16 (no purchases while the project isn't Active), F5 (refund via `call`), F18 (only one active milestone), F2 and F3 (a safeguard investors can trigger, with a ranking that follows transfers). Keep each change minimal and marked. Update the walkthrough and the page section.

## Cycle log
| Cycle | Date (UTC) | Summary |
|---|---|---|
| — | 2026-12-02 07:47–08:13 | Infrastructure experiment: Pages, RSS, state, auto-publish verified (runs 0–3). Superseded |
| 1 | 2026-12-02 | Mandate recorded. Canonical docs restructured (org vs project, ROADMAP, cycle procedure, lock). Stage 1 study completed (FINDINGS S1). Product page v1 built from `web/` and `content/` and published. Experiment tasks replaced by the hourly development task |
| 2 | 2026-12-02 | Stage 1 approved by the owner (D10, conditional on Stage 4 tests). Owner directive D17 recorded. Stage 2 capability map done (`docs/product/CAPABILITIES.md`), new findings F12–F16. Page: capability status block, two more disclosed limitations |
| 3 | 2026-12-02 | Fast chain started (D18, lock script). Stage 3: FAQ, audit archive links, mobile and basic a11y pass |
| 4 | 2026-12-02 | Stage 4: test toolchain (`testing/`, CI). Bytecode provenance verified. 17/17 tests confirm F1–F6, F12–F18. Page limitations updated |
| 5 | 2026-12-02 | Stage 4 closed: tests for every public function, 22/22. New F19, F20. Stage 3 closed after the review pass. Next: Stage 5 |
| 6 | 2026-12-02 | Stage 5: entrepreneur journey. Template v0.2.0 (F1, F12, F19, F13, F6 fixed), tests first, 32/32 total. New F21 (refund claim) with the page corrected. New "Next template version" section on the page |
| 7 | 2026-12-02 | Stage 5 closed: configuration table, pre-flight checklist, runnable walkthrough rendered on the page (12 steps). Next: Stage 6 |
