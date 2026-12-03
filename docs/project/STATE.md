# Current state

**Phase:** Product development under the mandate of 2026-12-02.
**Current stage:** Iteration 2, stage I2-9 (integration into the product site). MANDATE §15.
**Last cycle:** 39 (2026-12-03). Cadence: hourly only (D23). The hourly task fires into the persistent session (D24). The fast chain is paused (D23), and its mechanism is kept.

## Live outputs
- Product page v1: https://yarriva.github.io/FlowSol/
- RSS: https://yarriva.github.io/FlowSol/feed.xml
- State: https://yarriva.github.io/FlowSol/state.json
- Lab mirror: https://yarriva.github.io/yarriva_labs/projects/flow-sol/ (not mirroring yet, L1)

## Recurring operation
- Permanent development task: hourly, fires into the persistent session `session_014A87J9Q4pbAjxDKRFqbXn4` (D24). The prompt is fixed (MANDATE §9). ID `trig_01HC65k386En7M6VcA5kKGhN`, minute 32 of every hour UTC. The old fresh-session task `trig_01VdRCKmJ1yizTBSTjnJebr6` is disabled (B3).
- Experiment tasks are disabled (D15).

## Design freeze (D21, D22, MANDATE §14, lifted in part by §16)
Since cycle 40 (MANDATE §16, D31) `/`, the guides and `/app/` use the "Dusk" design language and may be changed for accessibility and UX. The concepts A, B, C and D at https://yarriva.github.io/FlowSol/concepts/ (`web/concepts/`) stay unchanged as alternatives awaiting the owner's choice (D22), except to fix factual errors.

## Next actions (in order)
1. **Hourly cycles** run in session `session_014A87J9Q4pbAjxDKRFqbXn4` (task `trig_01HC65k386En7M6VcA5kKGhN`, minute 32 UTC). Use holder `scheduled:session_014A87J9Q4pbAjxDKRFqbXn4` for the lock.
2. **Owner feedback on the cycle 40 design** takes priority when it arrives (MANDATE §16).
3. **I5-2 Link it** (ROADMAP Iteration 5): link `/app/compare.html` from the home page's "today vs next" risks and the supporter guide, each link checked (D32). Then I5-3. I5-1 done in cycle 52; the sandbox banners already link it
4. **Rule (D32):** every new public link or claim gets a check in the same cycle.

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
| 8 | 2026-12-02 | Stage 6: investor journey. Template v0.2 investor fixes (F2, F3, F16, F5, F18), 37/37 tests. Page and FAQ updated |
| 9 | 2026-12-02 | Owner directive on product accessibility (MANDATE §12, D20). Stage 3 reopened. Page rebuilt as experience v2 with an interactive funding simulator (roles, today vs. next version, money location, inactivity scenario). Technical content collapsible. Risks in plain language |
| 10 | 2026-12-02 | Stage 6 closed: recorded scenario B (silent creator, safeguard) on the page. T1 disclosed (the new owner controls the open milestone's funds). Process slip: a failed edit script let the lock release and a partial commit (`5ffeb46`) run, because the steps weren't chained. Completed in a follow-up commit. Lesson recorded in AGENTS.md |
| 11 | 2026-12-02 | Stage 7: Slither triage (no actionable issue). Template F14, F15 and Strings cleanup. Gas measured, T2 open. 40/40 tests. Page "Security and quality checks" collapsible |
| 12 | 2026-12-02 | Stage 7 closed: T2 optimized (packed unsorted ranking, 108k transfer gas, 1 rejected attempt), Slither gate and coverage in CI (template 87.7% statements), 41/41 tests |
| 13 | 2026-12-02 | Stage 8: creator and supporter guides as visual site pages, linked from the product page. F8 addressed in the guides |
| 14 | 2026-12-02 | Stage 8: money-flow SVG (today vs. next version) on the page and in the creator guide. Fast chain paused for the hourly continuity test |
| 15 | 2026-12-02 | Owner directive recorded: design freeze, three experience concepts (MANDATE §13, D21, D22) |
| 16 | 2026-12-02 | Concepts A (story), B (trail) and C (workbench) published under /concepts/ with a comparison page. Baseline v2 unchanged |
| 17 | 2026-12-02 | Owner directive: hourly only, fast chain paused (D23), keep all experience alternatives and don't wait (MANDATE §14). B3 confirmed: the fresh-session hourly run had no repository. Hourly task moved into the persistent session (D24) |
| 18 | 2026-12-02 | Hourly. Stage 8 closed: `guide-deploy.html` (no-coding practice deployment), its steps verified by a test, 42/42. Quota report had no rate-limit field this cycle, so there was no overage indicator to check |
| 19 | 2026-12-02 | Hourly. Stage 9 closed: lifecycle simulation (3 milestones, 12 supporters, 61 tx, invariants after every step, 3 seeds in CI), summary on the page. 45/45 |
| 20 | 2026-12-02 | Hourly. Stage 10 started: WHOLE_REVIEW.md (gaps G1–G11, proposals P1–P4). Template branch coverage 82.2%, functions 100%. 49/49 |
| 21 | 2026-12-02 | Hourly. Stage 10: amount helper P4 (`tool-amounts.html`), exact conversion tested (52/52), linked from the deploy guide. G4 resolved |
| 22 | 2026-12-02 | Hourly. Plain-language pass: inline explanations and an 11-term glossary on all pages. Stage 10 closed, so all stages are done. Post-Stage-10 loop starts |
| 23 | 2026-12-02 | Hourly. Loop: concept D "Side by side" (P1), a crowdfunding vs. Flow.Sol timeline with the silent-creator case, added to /concepts/ |
| 24 | 2026-12-02 | Hourly. Loop: G1 options paper (A immediate, B delay, C objection window). Option B prototyped in `templates/v0.2-proposal-delay/` with 2 tests (54/54). D25 open for the owner |
| 25 | 2026-12-02 | Hourly. Loop: template v0.2 capability delta (CAPABILITIES §7). Stage 2 gap closed. B5 recorded (action versions can't be verified, so they weren't changed blindly). Next: periodic monitoring |
| 26 | 2026-12-02 18:33 | Monitoring: 12/12 pages 200, feed well-formed (27 items, no duplicate GUIDs), latest CI success (`fb65504`), lab mirror still the old page (L1), lock OK. No product change, so no RSS item |
| 27 | 2026-12-02 19:33 | Monitoring: pages 12/12, feed 27 items with no duplicates, CI success, L1 unchanged, lock OK. No RSS item |
| 28 | 2026-12-02 | Owner directive: iteration 2, from explained to usable (MANDATE §15). AGENTS: monitoring only when no improvement is possible. ROADMAP Iteration 2 (I2-1 to I2-10). D26: real bytecode in an in-browser EVM |
| 29 | 2026-12-02 | Hourly. I2-1 done: in-browser EVM engine (`app/`, `web/app/engine.js`, 158 KB gzipped), real v0.2 and 0.1.68 bytecode, 4 Node tests in CI, `/app/` self-check runs in 152 ms in Chromium |
| 30 | 2026-12-02 | Hourly. I2-2 done (gaps): configurable template variant (D27, 3 tests, 57/57), engine config deploy (5/5), `/app/` five-step wizard with plan checks, creating a project on the real contract, checked in Chromium. Self-check moved to `/app/check.html` |
| 31 | 2026-12-02 | Hourly. I2-3 done (gaps): creator console, every owner function in plain language, replay persistence (D28), self-critique fixes (real sales on closed milestones, hidden actions when completed). Checked in Chromium |
| 32 | 2026-12-02 | Hourly. I2-4 done (gaps): supporter app (personas, quote before buying, buy, wallet, where the money is, history, transfer, safeguard with consequences), checked in Chromium |
| 33 | 2026-12-03 | Hourly. I2-5 done (gaps): 4 playground scenarios, shared playground bar (roles, time, export, import, reset), local e2e script passing. B6 recorded (no browser in CI) |
| 34 | 2026-12-03 | Hourly. I2-6 cycle 1: scenario library `docs/product/SCENARIOS.md` (S1–S7, 7 tests, 64/64). F22 (the safeguard can be captured by last-moment buying or a creator's second wallet), F23 (self-dealing, cheaper later rounds). Playground scenarios sock puppet and self-dealing, e2e passing |
| 35 | 2026-12-03 | Hourly. I2-6 done (gaps): P-S1 prototype `templates/v0.2-committed/` (takeover by committed tokens, closes S1 and S2, +15% purchase gas, D29 kept as a proposal), 71/71, Slither 0. Supporter app shows the owner's share of purchases and the price floor. Wizard floor hint corrected. e2e passing |
| 36 | 2026-12-03 | Hourly. I2-7 cycle 1: a11y audit (axe and keyboard) with `/app/` at 0 violations. Fixed near-invisible money figures, focus loss, live announcements (`web/app/a11y.js`), contrast and landmarks. Claims: sandbox "real contract" wording, F22 disclosed on `/` and in the supporter guide. Frozen-page issues recorded (A11Y-F) |
| 37 | 2026-12-03 | Hourly. I2-7 done (gaps): claim-by-claim audit of `/` and the guides. False claim found and fixed: CI skipped template-only changes (`templates/**` added). Gas claims guarded by `gas-compare.test.js` (76/76). Own S7 gas note corrected. FAQ links to the sandbox |
| 38 | 2026-12-03 | Hourly. I2-8 cycle 1: R1 "Why?" explainer on every past action (checks in order, plus changes from events). It exposed F24 (a late owner action continued after the takeover, splitting tokens and money), fixed in every v0.2 variant (D30), 84/84, Slither 0, engine rebuilt. Scenario "The creator comes back too late". e2e and axe passing |
| 39 | 2026-12-03 | Hourly. I2-8 done (gaps): R3 "a project in a link" (Share link, `/app/open.html`, nothing uploaded, full validation shared with Import, wizard length limits). CI 9/9 (app), e2e cross-context and corrupted-link refusal, axe 0 |
| 40 | 2026-12-03 | Owner design cycle (MANDATE §16, D31): "Dusk" design language for `/`, guides and `/app/` (dark depth, self-hosted Fraunces and Inter, animated money-flow hero, three sandbox doors, unified sandbox nav, plain-words orientation lines). No contract or feature change. e2e all scenarios, axe 0 on `/`, guides and `/app/` at 1280 and 390, app 9/9, contracts 84/84 |
| 41 | 2026-12-03 | Hourly. I2-9 done: the guides link into prepared sandbox situations through share links (close a milestone, come back too late, hand over after silence, back a project), guide CTAs point to the sandbox with the simulator kept as a second option. Fixed a cycle 40 defect: the home page "back a project" links opened `open.html` without a project (the link data was never written in). e2e now opens every prepared link on `/` and the guides and performs the handover through the guide link. axe 0, app 9/9 |
| 42 | 2026-12-03 | Hourly. I2-10 done: iteration 2 whole review (`docs/product/REVIEW_I2.md`) with a measured phone and desktop walkthrough, the agent's own errors and their pattern, gaps assigned. Iteration 3 planned (D32). Fixed W2 (collect styled as the main action only when money waits) and W6 (wizard default first milestone 25%). e2e, axe 0 on `/app/`, app 9/9, contracts 84/84 |
| 43 | 2026-12-03 | Hourly. I3-1 done (gaps): a "Next" card in the console (acts through the existing buttons) and the supporter app, one-row sandbox tools and people picker on phones, shorter banner, duplicate time buttons removed, plain words for "template 0.2", "Polygon", "Unassigned tokens" and fractional tokens. Console starts at 238 px (was 379), buy field 1,275 (was 1,333). New gap G-NEWOWNER (no new-owner interface after a handover) assigned to I3-3; the supporter app says so. e2e checks the Next card in all 7 stories, axe 0, app 9/9 |
| 44 | 2026-12-03 | Hourly. I3-2 done (B6 resolved): CI job `browser` runs the e2e and a new axe gate (`app/test/a11y-browser.cjs`, 10 pages at 1280 and 390, details opened, overflow and page errors) with the runner's Chrome via `playwright-core`; shared `app/test/browser-common.cjs`. The gate found three live issues: heading order on `/`, the creator guide overflowing on phones (from cycle 41's buttons) and its settings table. Fixed |
| 45 | 2026-12-03 | Hourly. I3-3 in progress: G-NEWOWNER resolved. The console acts as whoever owns the project now ("Owner console · you are Sam, the new owner"), with a "Restart the project" step after a handover; the supporter app links to it. e2e plays the whole path (story → restart → close → collect 210 coins as Sam). axe gate 0, app 9/9 |
| 46 | 2026-12-03 | Hourly. I3-3 done: a project shelf (Projects in the sandbox tools, up to 12 kept in this browser; a new project, opened link, story, import or reset moves the current one there) and refused attempts recorded (`refused: true`) and replayed, so they stay in the history. Plain text for two ERC20 errors. Dialog buttons styled (unstyled since cycle 40). e2e checks the shelf and a refusal after reload; axe gate 0 plus the dialog; app 9/9 |
| 47 | 2026-12-03 | Hourly. I3-4 done: R2 prototype "Say it" (`/app/say.html`, `web/app/say.js`): a typed sentence becomes one action, shown in plain words and as the exact call with its sender before running; likely refusals are warned. 6 parser tests (app 15/15), e2e (buy, refused close kept after reload, unknown sentence, time), axe gate now 11 pages, 0 |
| 48 | 2026-12-03 | Hourly. I3-5 done: iteration 3 whole review (`docs/product/REVIEW_I3.md`), iteration 4 planned (D33). Fixed: overstated "being fixed" claims about the safeguard gap on `/` and the supporter guide (the fix is built and awaits the owner), a favicon 404 on every page (new `assets/favicon.svg`), and the axe gate now also fails on console errors (negative test passed). e2e, axe 0 on 11 pages |
| 49 | 2026-12-03 | Hourly. I4-1 done: five-minute test kit `/kit.html` (three tasks that open the prepared projects already used by the guides, what to watch for, a timer per task, result and notes, follow-up questions, a plain-text summary to copy or save; kept only in this browser). Linked from the home page footer. e2e (notes kept after reload, every note in the summary, its links), axe gate now 12 pages, 0 |
| 50 | 2026-12-03 | Hourly. I4-2 done: on phones the sandbox navigation fits (no "Product", "New project" shortened to "New"; was 107 px off-screen), and the supporter's buy field starts at 799 px instead of 1,275 (shorter status line, "In plain words" collapsible on phones, the "Next" card hidden when it only points at the buy box, risk notes moved between the quote and the Buy button). `measure.cjs` is now a CI gate. e2e, axe 0 on 12 pages, app 15/15 |
| 51 | 2026-12-03 | Hourly. I4-3 done: iteration 4 review (`docs/product/REVIEW_I4.md`), iteration 5 planned (D34). New check: keyboard-only paths. Found and fixed: 9 Tab stops in the people picker, now a radio group with arrow keys (26 → 18 Tab presses to the amount); a new e2e block gates the picker and the "Say it" Enter path. e2e, axe 0 on 12 pages, phone layout gate |
| 52 | 2026-12-03 | Hourly. I5-1 done: `/app/compare.html` plays three stories (collecting the money, the creator goes silent, closing the project) on the live 0.1.68 bytecode and on 0.2.0, step by step, with the differences named. The 0.1.68 source used is identical to `contracts/flow_flattened.sol`, the one matched to the live bytecode (FINDINGS). 3 Node tests on both bytecodes, e2e block (banner link, keyboard, direct link), axe 0 on 13 pages. The sandbox banners link it; on phones that adds a line (buy field 799 → 820 px, gate 844) |
