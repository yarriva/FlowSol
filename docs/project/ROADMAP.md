# Roadmap

> **Iteration 23 is active (agent plan under MANDATE §15 authority, D58).** Iterations 1–22 are complete and kept as history below. Owner feedback on the cycle 40 design (MANDATE §16) takes priority over every stage.

## Iteration 23: the two steps that failed silently become checks
Source: `docs/product/REVIEW_I22.md` §4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I23-1 | HQ intake check | `infra/hq_intake.py` lists dispatch and task IDs in the HQ brief that STATE doesn't record; AGENTS.md step 3 runs it | Tested on the current brief and on a brief with an unrecorded ID; a fetch failure is reported as a failure | done (cycle 111): `infra/hq_intake.py` (exit 0 all recorded, 2 unrecorded IDs listed, 3 fetch failed, 4 no IDs found); live run on the brief: 1 dispatch and 3 tasks, all recorded; `app/test/hq-intake.test.mjs` (5 cases, including an ID mentioned outside the STATE section); AGENTS.md step 3 runs it | 1 |
| I23-2 | Page version guard | The build refuses a changed `web/` under an unchanged `page_version` | Tested both ways | done (cycle 112): `infra/build_site.py` keeps a sha256 of `web/` with the version it was recorded at (`page_fingerprint` in `content/progress.json`); a changed `web/` under the same version fails the build, a raised version records the new fingerprint. Tested both ways (`page-version.test.mjs`) and end to end (one byte added to `web/kit.html`: build refused); CI checks the committed `web/` against the record | 1 |
| I23-3 | Whole review, iteration 23 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | not started | 0 |

## Iteration 22: every claim a first-time reader meets has a source
Source: `docs/product/REVIEW_I21.md` §4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I22-1 | The inventory, widened | `PREDICTIONS.md` also covers `web/index.html` and the four guides, and the finder also catches "goes to", "passes to", "hands control to" | Every found sentence has a source or is listed "none" | done (cycle 108): the inventory reads `web/index.html`, the creator, supporter and deploy guides, the test kit and the amount helper, and finds handover phrasings. 159 sentences (was 81): copy 33, test 89, past 10, other 25, none 2 (the heirs in the stories `silent` and `latereturn`). It found one more imprecise sentence on the product page ("the largest current holder"), corrected. The new "test" sources are assigned by test name and not yet read against their tests | 1 |
| I22-2 | Close the "none" rows | Each gets a test, a rewrite or a correction | 0 "none" rows | done (cycle 109): `app/test/story-heirs.test.mjs` replays every next-version story with a handover (silent, sockpuppet, stale twice, latereturn): each goes to the largest holder other than the owner at that moment; in `silent` the creator holds more than the heir. Both "none" rows closed: 159 sentences, none 0. Ten of the new "test" sources read against their tests (earliest milestone, unsold tokens, ACTION_MATRIX today and completed, F19, P-S1, 0.84 floor, money); the owner-left-out sources now also name `story-heirs` | 1 |
| I22-3 | Whole review, iteration 22 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 110): `docs/product/REVIEW_I22.md`; the new sources checked against the test bodies they rest on (others by title), one mislabel corrected; iteration 23 planned (D58) | 1 |

## Iteration 21: the end-state questions, put to the owner
Source: `docs/product/REVIEW_I20.md` §4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I21-1 | The brief | `docs/product/END_STATE_OPTIONS.md`: F30, F31, F32, each with what happens (and the test showing it), who it can harm, and options in words with trade-offs. No Solidity written or changed | Each behaviour claim cites a test; listed in `BLOCKERS.md` as non-blocking | done (cycle 101): `docs/product/END_STATE_OPTIONS.md`: Q1 (F30), Q2 (F31), Q3 (F32), each with tested behaviour, who it can harm, what the apps do now, and options A–C in words; no recommendation; what the agent can't judge. Listed in `BLOCKERS.md` (D53, non-blocking) | 1 |
| I21-2 | Where people meet it | The creator and supporter guides link the brief where they describe ending a project or the 180-day count | A check per new link (D37) | done (cycle 106): the creator guide links the brief from the 180-day tip (Q2, with F31 stated) and from "Complete the project" (new warning: F30, F32); the supporter guide from the safeguard step (new tip: ask soon, F32, F30). `app/test/end-state-links.test.mjs` checks each link, its heading anchor and the cited findings | 1 |
| I21-3 | Whole review, iteration 21 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 107): `docs/product/REVIEW_I21.md`; nine "largest holder" sentences corrected to "other than the owner" (replayed on the bytecode); iteration 22 planned (D57) | 1 |

## Iteration 20: no prediction without a run
Source: `docs/product/REVIEW_I19.md` §4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I20-1 | The inventory | Every app sentence that says what the contract would or will do, with its source: copy run, bytecode test, or neither | Kept in `docs/product/`, generated where possible | done (cycle 98): `docs/product/PREDICTIONS.md`, generated by `predictions.test.mjs`: 51 sentences; copy 21, test 26, past 2, other 1, none 1 (the say-it page's "isn't the owner, so the contract should refuse this"). The test fails on any new predictive sentence without a stated source. Limit: found by keywords (would, will, refuse…), so "in N days any supporter can ask" isn't caught. Also fixed: the check page said the apps "will be built" on the engine; they are | 1 |
| I20-2 | Close the "neither" rows | Each derived from a copy run, pinned by a test across the matrix states, or removed; also widen the finder to sentences that predict without its keywords ("can", "in N days") | A check per row | done (cycle 99): the say-it non-owner warning pinned by `non-owner.test.mjs` (every owner action by a supporter refused, 3 versions); finder widened to "can ask/hand/buy…" and "in N days": 81 sentences, copy 28, test 44, past 8, other 1, none 0. The wider finder caught three more sentences written for the common case, all "any supporter can" when nobody but the owner holds tokens: the supporter app's reading of the contract's own countdown (two sentences) and the console's F32 warning; now from a copy. The safeguard box said control goes "to the largest holder" (not so after F25 or F3); now "the holder it picks from its list, shown below". e2e i192 | 1 |
| I20-3 | Whole review, iteration 20 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 100): `docs/product/REVIEW_I20.md`; the 44 test sources read against their tests (no gap); new check that each named test exists; iteration 21 planned (D53) | 1 |

## Iteration 19: the supporter's side of the end states
Source: `docs/product/REVIEW_I18.md` §4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I19-1 | Ending the project, for supporters | The F32 case (creator returns after 180 days and ends the project) in the safeguard table on every version, with what a supporter can still do; said in the supporter app once 180 days have passed | Bytecode test; e2e | done (cycle 95): new safeguard case "The creator comes back after 180 days and ends the project first" (all three versions; next and P-S1: Maya keeps control, 27.2 coins locked; today: Sam) and the supporter option "ask as soon as 180 days have passed" (gets control on both); supporter app at day 180+ says the owner can still end the project; the table's stake step now opens a paused milestone before closing it (no existing cell changed); `safeguard-table.test.mjs`, `project-end.test.mjs` (11), e2e i141/i142/i162 | 1 |
| I19-2 | Supporter confirmations, every state | Each supporter action's confirmation and note compared with the matrix states | A check per fix | done (cycle 96): supporter app checked in five states (10 days, 181 days, paused by a handover, that owner silent 181 more days, ended). Three mismatches fixed: the handover confirmation was the same text in every state (now from a copy: refused with the reason, or who would get control); the purchase quote promised tokens while the bytecode refuses buying in a paused project; the day-180 step said "any supporter can now hand control over" even when nobody but the owner is on the list (and "a later buyer" while buying is paused). Send and allowance work in every matrix state, so they need no warning. `project-end.test.mjs` (13), e2e i191; i132 and i162 updated | 1 |
| I19-3 | Whole review, iteration 19 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 97): `docs/product/REVIEW_I19.md`; day-150 supporter step fixed (same copy check as at 180 days); allowances added to the action matrix; iteration 20 planned (D52) | 1 |

## Iteration 18: every action, in every state
Source: `docs/product/REVIEW_I17.md` §4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I18-1 | The matrix | Each action the apps offer, in each project state (active, paused, after 180 silent days, after a handover, completed or archived, ownership given up on 0.1.68), run on the bytecode of both versions; compared with what the app shows before and after | Generated by a test; kept as a table in `docs/product/` | done (cycle 92): `docs/product/ACTION_MATRIX.md`, 13 actions × 8 states × 2 versions, generated by `action-matrix.test.mjs`; found FINDINGS F30 (ending a project with a paused milestone locks its coins), fixed with a warning in the console and a note in the supporter app (`project-end.test.mjs`, e2e i181) | 1 |
| I18-2 | Fix the mismatches | Each mismatch the matrix finds | A check per fix | done (cycles 92–93): F30 (cycle 92). F31: only “I'm still active” restarts the 180-day count, on every version (cycle 92's note that add/close restart it on 0.1.68 was an unchecked guess, and wrong); the console shows the count, and the handover confirmation says the new owner inherits it (`owner-clock.test.mjs`, e2e i182). Buttons the bytecode would refuse: collect, complete and archive now say so before the press (previews from cycles 90 and 92). Also fixed: on 0.1.68 the handover confirmation said the new owner would "collect released money", which today's contract can't do | 2 |
| I18-3 | Whole review, iteration 18 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 94): `docs/product/REVIEW_I18.md`; handover confirmation and F30 advice now worked out on a copy; FINDINGS F32; iteration 19 planned (D51) | 1 |

## Iteration 17: the creator's decisions, shown before they happen
Source: `docs/product/REVIEW_I16.md` §4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I17-1 | Add a milestone | As the creator types tokens and price, the console shows what changes for supporters: tokens per coin against the previous milestone (S4), supply still unallocated, the floor; worked out on a copy of the project | Figures checked against the bytecode in a test; e2e; 390 px screenshots | done (cycle 89): "Before you add it" in the console's add form, from `previewAddMilestone()` (addMilestone run on a copy): refusals in plain words, a handover the addition would trigger, coins raised if all sell, tokens per coin against the previous milestone (S4), supply left; on today's contract a warning when the request exceeds the tokens the contract holds (F19). e2e i171 (saved project unchanged); 390 px screenshot | 100 |
| I17-2 | Close and collect | The confirmations give numbers from a copy: where unsold tokens go, what the creator then holds and how that affects the handover list, what collecting leaves in the contract | Same | done (cycle 90): `previewAct()` runs the action on a copy; the close confirmation gives the unsold tokens that move to the owner, their resulting holding and share of supply, and (next version) that the handover list doesn't count them (F25); collecting now asks first and says how many coins move and what stays locked (T1); both add a refusal or handover the action would cause. e2e i172 on both versions; 390 px screenshot | 100 |
| I17-3 | Whole review, iteration 17 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 91): `docs/product/REVIEW_I17.md`; previews after 180 days of inactivity corrected (FINDINGS F29); `owner-silence.test.mjs`; e2e i173; iteration 18 planned (D50) | 100 |

## Iteration 16: what a supporter can do about it
Source: `docs/product/REVIEW_I15.md` §3.1, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I16-1 | Actions, tested | For each case of the safeguard table, whether a supporter action changes the outcome (asking promptly after 180 days, buying more before the deadline, nothing), with limits stated (transaction ordering on a real network) | Each answer a run on the bytecode, pinned in a test | done (cycle 86): six actions (`ACTIONS` in `safeguard.js`), each compared with the same case without it, pinned in `safeguard-table.test.mjs`; shown under "What a supporter can do" on `/app/safeguard.html` with the ordering limit; e2e i141 | 100 |
| I16-2 | Offer them at the moment of choice | The supporter app's safeguard box and next step, and the supporter guide, say what helps and what doesn't, linked to the runs | A check per link (D37); 390 px screenshots | done (cycle 87): supporter app (next version) warns from day 150 with a link to the tested options, the next step after 180 days says what asking soon does, the safeguard box has "What helps" (`#helps`); the supporter guide states F28 with a link; e2e i162 (days 160 and 181, both links); 390 px screenshot | 100 |
| I16-3 | Whole review, iteration 16 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 88): `docs/product/REVIEW_I16.md`; a summary sentence that contradicted F28 corrected; `ask-claims.test.mjs`; iteration 17 planned (D49) | 100 |

## Iteration 15: what is at stake, in coins
Source: `docs/product/REVIEW_I14.md` §3.2, §3.3, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I15-1 | Coins per cell, and a summary | Each cell of the safeguard table also shows what the person in control can take out (restart, close the open milestone, withdraw) and their net coins; concern counts per contract at the top | Generated from the same runs and pinned in the table test; e2e; 390 px screenshots | done (cycle 83): each cell shows what the one in control can take out and their coins overall (both creator wallets together where there are two); summary of concern counts on top; pinned in `safeguard-table.test.mjs`; e2e i141. Page at 390 px: 8.5 screens (7.1 before; the summary makes scrolling optional) | 100 |
| I15-2 | Say it where it is decided | FINDINGS F27 in the supporter guide, a `capture` story on the comparison page (material for D29), SCENARIOS | A check per link (D37); claims pinned by `capture-gain.test.mjs` | done (cycle 84): comparison story `capture` (0.2.0: Avi ends +27.2; P-S1: Sam receives control and collects Avi's 50), pinned in `compare.test.mjs`; F27 sentence and link in the supporter guide, e2e i152; SCENARIOS S1 cites F27 since cycle 82 | 100 |
| I15-3 | Whole review, iteration 15 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 85): `docs/product/REVIEW_I15.md`; neighbour checks held; fix-pair stories link the safeguard table; iteration 16 planned (D48) | 100 |

## Iteration 14: the safeguard, case by case, in one place
Source: `docs/product/REVIEW_I13.md` §4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I14-1 | One table | For supporters: every known case where control can go to someone other than the intended supporter, with today's contract, the next version and P-S1 per case, each cell backed by a run on the bytecode and a link to play or compare it | The table is generated from the tests' own runs; e2e; 390 px screenshots | done (cycle 80): `/app/safeguard.html`, seven rows (the eight cases of REVIEW_I13 §4, with F3 and the D29 trade-off as one timeline), pinned by `safeguard-table.test.mjs`, e2e i141 | 100 |
| I14-2 | Link it | From the supporter app's safeguard box, the supporter guide and the comparison page | A check per link (D37) | done (cycle 81): links from both versions of the supporter app's safeguard box, the supporter guide's warning and the comparison page's lead; e2e i142 follows each to the table | 100 |
| I14-3 | Whole review, iteration 14 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | done (cycle 82): `docs/product/REVIEW_I14.md`; FINDINGS F27; iteration 15 planned (D47) | 100 |

## Iteration 13: who gets control, shown before it happens
Source: `docs/product/REVIEW_I12.md` §3.2, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I13-1 | Whom a handover would pick | The supporter app names the account the contract would hand control to, found by running the handover on a copy of the sandbox; with the F25 gap when the pick isn't the largest holder in fact | e2e on the silent story and an F25 case; 390 px screenshots | done | 1 |
| I13-2 | A story for F25 | A former owner sends every token away and two handovers later gets control back holding none. Opens in the supporter app | Replayed on the bytecode; e2e; linked where the gap is described (D37) | done (story `stale`, linked from the supporter guide) | 1 |
| I13-3 | Material for D29 | The comparison of the next version and P-S1 adds F25 with the tests' results; no recommendation | Each statement pinned in a test | done (comparison stories `formerowner`, `staleowner`) | 1 |
| I13-4 | Whole review, iteration 13 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 79, `docs/product/REVIEW_I13.md`) | 1 |

## Iteration 12: who holds the tokens
Source: `docs/product/REVIEW_I11.md` §3.2, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I12-1 | Show the holdings | The supporter app shows, for both contracts, how many of all tokens the owner holds, how many sit in the contract, and how many supporters hold | Each figure read from the contract and pinned in a test; e2e; 390 px screenshots | done | 1 |
| I12-2 | A story | The creator takes the whole supply without a sale on the next version; what it does and doesn't change for supporters (control: no, by itself; the share of tokens: yes). Opens in the supporter app | Replayed on the bytecode; e2e; linked where the risks are listed (D37) | done (story `grab`, linked from the supporter guide) | 1 |
| I12-3 | Whole review, iteration 12 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 75, `docs/product/REVIEW_I12.md`) | 1 |

## Iteration 11: the live contract's risks, tried by hand
Source: `docs/product/REVIEW_I10.md` §3.3, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I11-1 | Three stories on 0.1.68 | F3 (a supporter who sold everything receives control), F16 (purchases while paused), F19 (an oversized milestone that can never close; changed from "runs out of tokens" in cycle 70, which takes thousands of capped purchases to reach) | Each statement pinned on the 0.1.68 bytecode; e2e; 390 px screenshots | done | 1 |
| I11-2 | Link them | From the home page's and the supporter guide's sections on today's limits; `play.html#<story>` marks the story and focuses its button, without playing it | A check per link (D37) | done | 1 |
| I11-3 | Whole review, iteration 11 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 72, `docs/product/REVIEW_I11.md`) | 1 |

## Iteration 10: today's contract, hands-on
Source: `docs/product/REVIEW_I9.md` §3.4, §5.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I10-1 | A project on today's contract | A prepared project on the 0.1.68 bytecode in the console and supporter app; missing actions shown with the reason; `renounceOwnership` behind a warning; saved projects record their contract | e2e; axe; 390 px screenshots | done | 1 |
| I10-2 | Checks | ABI coverage for 0.1.68; claims pinned on its bytecode; `STATE.md` header test; "Why?" and "Say it" for 0.1.68; the accessibility gate on a 0.1.68 project | Tests fail on an uncovered function or a stale header | done | 1 |
| I10-3 | Whole review, iteration 10 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 69, `docs/product/REVIEW_I10.md`) | 1 |

## Iteration 9: every contract function reachable without code, or a stated reason why not
Source: `docs/product/REVIEW_I8.md` §3.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I9-1 | What supporters should see; a deliberate handover | Commitment and owner-status text in the supporter app; `transferOwnership` in the console | e2e; axe; 390 px screenshots | done | 1 |
| I9-2 | The rest | Allowances as a plain tool; `updateMilestoneStatus` where it differs; ABI coverage test | Test fails on an uncovered function | done | 1 |
| I9-3 | Whole review, iteration 9 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 66, `docs/product/REVIEW_I9.md`) | 1 |

---

> Iteration 8 (complete, cycles 61–63).

## Iteration 8: material for the open owner decisions, on the real code
Source: `docs/product/REVIEW_I7.md`.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I8-1 | The proposed fix, side by side | P-S1 (`v0.2-committed`) in the sandbox engine; the two capture stories on 0.2.0 and P-S1 | Node tests on both bytecodes; e2e | **done** (cycle 61: 4 stories incl. the trade-off and the residual case, fee cost measured) | 1 |
| I8-2 | The released-money question | Show T1 on the real code as a question for the owner | Node test; no recommendation | **done** (cycle 62, `/app/compare.html#released`) | 1 |
| I8-3 | Whole review, iteration 8 | Review against MANDATE §1, §15, §16; an ARTIFACTS completeness check | Gaps accepted or assigned; test | **done** (cycle 63, `docs/product/REVIEW_I8.md`, ARTIFACTS test) | 1 |

---

> Iteration 7 (complete, cycles 58–60).

## Iteration 7: every statement about the contracts is checked against the code
Source: `docs/product/REVIEW_I6.md`.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I7-1 | Supporter and creator guides | Classify every statement about contract behavior and check each on its bytecode | A failing test on disagreement or on an unclassified changed statement | **done** (cycle 58, `app/test/guide-claims.test.mjs`: 14 statements, none wrong) | 1 |
| I7-2 | Deploy guide and remaining pages | The same for the deploy guide, the amounts tool, the kit and sandbox help texts | As I7-1 | **done** (cycle 59: deploy guide, amount tool, a console help text; one imprecise statement corrected) | 1 |
| I7-3 | Whole review, iteration 7 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 60, `docs/product/REVIEW_I7.md`) | 1 |

---

> Iteration 6 (complete, cycles 55–57).

## Iteration 6: no claim about today's contract without the real code behind it
Source: `docs/product/REVIEW_I5.md`.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I6-1 | Two more stories | "Buying while paused" (F16) and "the top supporter sold" (F3) on both contracts, over the same span of time | Node tests on both bytecodes; e2e | **done** (cycle 55: stories `paused` and `sold`, watched values) | 1 |
| I6-2 | Check the simple simulator | Every today/next message in `assets/sim.js` checked against the matching bytecode | A failing test on disagreement | **done** (cycle 56, `app/test/sim-claims.test.mjs`; found and corrected one wrong claim) | 1 |
| I6-3 | Whole review, iteration 6 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 57, `docs/product/REVIEW_I6.md`) | 1 |

---

> Iteration 5 (complete, cycles 52–54).

## Iteration 5: today and tomorrow, side by side, on the real code
Goal: people see for themselves what the live contract does differently from the next version. Source: `docs/product/REVIEW_I4.md`.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I5-1 | Same story, two contracts | Play the same actions on the live 0.1.68 bytecode and the next version, step by step, differences in plain words | Node tests against both bytecodes; e2e; axe gate | **done** (cycle 52, `/app/compare.html`, `app/test/compare.test.mjs`) | 1 |
| I5-2 | Link it | Link the comparison from the places that describe today's limits | Each link checked (D37) | **done** (cycle 53: 5 links, each opened by e2e) | 1 |
| I5-3 | Whole review, iteration 5 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 54, `docs/product/REVIEW_I5.md`) | 1 |

---

> Iteration 4 (complete, cycles 49–51).

## Iteration 4: ready for people
Goal: evidence from people, and a phone experience without crowding. Source: `docs/product/REVIEW_I3.md`.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I4-1 | Five-minute test kit | A page the owner can use with anyone: three tasks, what to watch for, notes that become a copyable summary, nothing uploaded | The kit page passes the axe gate and e2e, and its summary contains every note typed | **done** (cycle 49: `/kit.html`) | 1 |
| I4-2 | Phone polish | Shorter sandbox navigation on phones; the buy field within the first screen after the "Next" card | `measure.cjs`: buy field above 844 px on 390×844; navigation without off-screen items; axe 0 | **done** (cycle 50: buy field 799 px, nav fits; now a CI gate) | 1 |
| I4-3 | Whole review, iteration 4 | Review against MANDATE §1, §15, §16 and any reported test results | Gaps accepted or assigned | **done** (cycle 51, `docs/product/REVIEW_I4.md`) | 1 |

---

> Iteration 3 (complete, cycles 43–48).

## Iteration 3: from usable to comfortable
Goal: a first-time visitor on a phone gets through a whole lifecycle without help. Same rules as before (at most 5 substantial consecutive cycles per stage, whole review at the end). Source: `docs/product/REVIEW_I2.md`.

| # | Stage | Goal | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|
| I3-1 | Guided first run | Next-step hint in the console and supporter app, slimmer sandbox chrome on phones, no duplicate controls, remaining words explained (W1–W5) | Walkthrough script: the console starts higher than 379 px and the buy field higher than 1,333 px on a 390×844 screen. axe 0. e2e passing | **done (gaps)** (cycle 43: console 238 px, buy field 1,275 px; gap: the buy field is still far down, reached by the next-step link) | 1 |
| I3-2 | Browser checks in CI (B6) | Run e2e and axe in GitHub Actions with the runner's browser | Both run in CI on app and site changes, or B6 stays with the reason recorded | **done** (cycle 44: job `browser`; the gate found 3 live issues, fixed) | 1 |
| I3-3 | Projects, history and the new owner | Several sandbox projects per browser; refused attempts kept in history; **act as the new owner after a handover** (found in cycle 43: the console only acts as the creator, so after a handover buying stays paused and the story stops) | A second project doesn't replace the first; a refusal survives a reload; after a handover the new owner can restart the project and close the milestone in the sandbox | **done** (cycles 45–46) | 2 |
| I3-4 | R2 research | Plain-sentence actions prototype | One tested prototype | **done** (cycle 47: `/app/say.html`, A11Y_RESEARCH R2) | 1 |
| I3-5 | Whole review, iteration 3 | Review against MANDATE §1, §15, §16 | Gaps accepted or assigned | **done** (cycle 48, `docs/product/REVIEW_I3.md`) | 1 |

---

> Iteration 2 (complete, cycles 29–42).

## Iteration 2: from explained to usable
Same rules: at most 5 substantial consecutive cycles per stage, temporary gaps allowed, whole review at the end. The agent may add or reorder stages within the original vision.

| # | Stage | Goal | Main outputs | Completion criteria | Status | Cycles |
|---|---|---|---|---|---|---|
| I2-1 | Sandbox engine | Run the **real** contract bytecode (template v0.2 and the deployed 0.1.68) in the visitor's browser, with test accounts, balances and time travel | `web/app/` engine module (a bundled in-browser EVM), the compiled artifacts, an engine test | The browser runs deploy, buy, close, withdraw and the takeover against real bytecode, with the same results as the Hardhat tests | **done** (cycle 29) | 1 |
| I2-2 | New-project wizard | Set up a project in plain language and deploy it into the sandbox | Wizard steps (project, milestones, price and cap with checks, review) | A non-developer creates a working sandbox project without Remix or unit arithmetic | **done (gaps)** | 1 |
| I2-3 | Entrepreneur console | Manage the project: milestones, activate, close, withdraw, status, completion, activity | Console with plain-language actions and confirmations | Every owner function of v0.2 is usable from the console. Errors explained in words | **done (gaps)** | 1 |
| I2-4 | Supporter app | Browse, check terms, buy in plain units, see holdings, where the money is, the safeguard | Supporter view with wallet, history and the risk notes | Every supporter function is usable. Purchase limits explained before buying | **done (gaps)** | 1 |
| I2-5 | Lifecycle playground | Switch personas, advance time, run preset scenarios end to end | Persona switcher, time controls, scenario presets, save and restore | A full lifecycle including the takeover can be played without leaving the page | **done (gaps)** | 1 |
| I2-6 | Scenarios: use cases, failures, security, economics | Examine varied cases and their consequences | Scenario library with tests (griefing, cap economics, rounding, takeover games, over-allocation, price choices) and plain-language write-ups | Each scenario reproducible in the playground and covered by a test | **done (gaps)** | 2 |
| I2-7 | Self-critique of iteration 1 | Review the agent's own outputs for errors, weak claims and accessibility | An a11y audit (automated plus a manual checklist), a claims audit of the pages and docs, and fixes to factual errors | Every page passes the automated a11y checks. Every public claim has a source or a test | **done (gaps)** | 2 |
| I2-8 | Original accessibility research | New ways to make the product accessible, beyond concepts A–D | Prototypes and notes | At least one tested new direction | **done (gaps)** | 2 |
| I2-9 | Integration | Make the app reachable from the product site while keeping all alternatives | Entry points, guides updated to the app, RSS | A visitor reaches the app from `/` in one click | done (cycles 40–41) | 2 |
| I2-10 | Whole review, iteration 2 | Review against MANDATE §1 and §15 | Review document and the next iteration's plan | Gaps accepted or assigned | **done** (cycle 42, `docs/product/REVIEW_I2.md`) | 1 |

---

**I2-1 result (cycle 29):** `app/src/engine.js` uses `@ethereumjs/vm` 10.1.3 and ethers 6 to deploy the compiled template v0.2 or 0.1.68 bytecode (from `testing/artifacts`, via `app/scripts/artifacts.mjs`) into an in-memory EVM, with 10 named test accounts holding 10,000 pretend coins each, time travel (`advance`), decoded revert reasons and decoded events. Bundle `web/app/engine.js`: 531 KB minified, 158 KB gzipped. Node tests (`app/test/engine.test.mjs`, 4/4) cover deploy, buy, close, withdraw, completion, readable reverts, the takeover after 181 days, and 0.1.68's locked funds. They're in CI. In Chromium the engine boots and runs the 6-step self-check in 152 ms (`/app/`). Known simplification: gas isn't charged (`runCall`).

**I2-2 result (cycle 30):** `/app/` is now a five-step wizard (project, tokens and commitment, first milestone, price floor and purchase cap, review), with plain-language validation, a live "supporters will see" card and plan checks (purchase size, sell-out count, share of supply, price floor). **Create in sandbox** deploys the configurable template with the entered settings via the engine, then offers "let a supporter buy" and "close and collect" on the real contract. Settings are remembered in localStorage. It was checked end to end in Chromium: validation messages, creation, buy, close and collect, no JS errors, no mobile overflow. Gaps: the end-to-end browser test isn't in CI (Playwright isn't installed there), and after creation the console and supporter app are still missing (I2-3, I2-4).

**I2-3 result (cycle 31):** `/app/console.html`. Every owner function works from plain-language controls, checked in Chromium: close (with a confirmation), collect, add milestone (amount helper, supply and price-floor checks with plain reasons), open, pause, "I'm still active", complete and archive (with confirmations). There are sandbox helpers (supporters buy, +30 and +181 days), an activity timeline and money stats. `web/app/session.js` stores the wizard config plus an action log in localStorage and **replays** it on load. The deterministic engine restores the exact state after a reload (verified). Contract reasons map to plain explanations (`explain`). Self-critique fixed: closed milestones show the real sales from `MilestoneClosed` instead of the filled counter (F4), and actions are hidden on a completed project. Gaps: the console browser test isn't in CI, and there's one sandbox project per browser.

**I2-4 result (cycle 32):** `/app/support.html`, using the same replayed session. A persona switch (9 supporters), the open milestone in plain terms, a **live quote before buying** (cap, 0.1-token minimum, remaining tokens, expected tokens, "whole amount buys tokens", "locked until closed"), buy, wallet, "where the money is", history, giving tokens to another supporter, and the **safeguard** with its consequences explained (T1) and a +181 days helper. Checked in Chromium: all quote messages, two personas buying, a transfer, the early takeover refused with a plain reason, the takeover after 181 days moving control to the largest holder (Sam, after giving 10 tokens away), buying refused while paused, no JS errors, no mobile overflow. Self-critique fixed: "Pause" from the contract shown as "Paused". Found while building: spreading an ethers `Result` loses named fields, so values are copied explicitly. Gaps: failed attempts appear in history only until reload (only successful actions are persisted), and the browser test isn't in CI.

**I2-5 result (cycle 33):** `/app/play.html` with 4 scenarios (`web/app/scenarios.js`): a healthy project with 3 milestones and completion, the creator going silent with a supporter's takeover, an over-sized milestone refused, and a small cap with a slow sale. Each replays real contract actions into a fresh session, then opens the console or the supporter app, and refusals are carried over and explained. A shared **playground bar** (`web/app/bar.js`) on the console and supporter app: role switch, scenarios, sandbox date, +1, +30 and +181 days, **Export** (copyable JSON), **Import** (validated, with a plain error) and **Reset**. A local e2e script `app/test/e2e-playground.cjs` plays all scenarios and exercises the bar, and exits non-zero on failure (passing). Self-critique fixes: a plain import error, and "last owner activity" instead of "creator" (after a takeover the clock belongs to the new owner). Gap: no browser in CI (B6).

**I2-6 progress (cycle 34):** `docs/product/SCENARIOS.md`, S1–S7, each a passing test in `testing/test/scenarios.test.js` (64/64 total). Two gaps in the safeguard (S1 last-moment capture, S2 sock puppet: the creator keeps control through a second wallet) and two disclosed risks (S3 self-dealing, S4 cheaper later rounds). Proposals P-S1 (rank by committed tokens), P-S3 (show the owner's share of purchases), P-S4 (optional non-decreasing price). Two new playground scenarios (sock puppet, self-dealing), e2e passing with 6 scenarios. **I2-6 result (cycle 35):** P-S1 prototyped as `templates/v0.2-committed/` (7 tests, 71/71, Slither 0), closing S1 and S2 with one residual case (D29: kept as a proposal). P-S3 (owner's share of purchases) and the S4 disclosures are live in the supporter app and the wizard. e2e checks them. Gaps: the S1 residual, P-S4 not built (optional rule), and no browser in CI (B6).

**I2-7 progress (cycle 36):** `docs/product/AUDIT_I2.md`. The sandbox app has 0 axe violations (WCAG A/AA) at 1280 and 390 px, after fixing near-invisible text in the supporter app's money panel, focus loss after every action, unreliable status announcements (`web/app/a11y.js`), contrast and landmarks. Claims fixed: "the real contract" wording in the sandbox, "next version" inside the sandbox, and the safeguard gap F22 disclosed on `/` and in the supporter guide. Frozen pages: issues recorded and held under the design freeze. Remaining: a full claim-by-claim audit.

**I2-7 result (cycle 37):** a claim-by-claim audit of `/`, the guides and the amount helper (table in `AUDIT_I2.md`). It found one false public claim: CI didn't run on template-only changes, contrary to "run on every change". Fixed. It also found one overstated agent note (S7 gas), corrected. The gas claims on `/` are now guarded by `testing/test/gas-compare.test.js` (76/76). The FAQ links to the sandbox. Gaps: a11y on the frozen pages (A11Y-F), no screen-reader listening test, two unmeasured statements kept as marked estimates or sources.

**I2-8 progress (cycle 38):** R1 "Why?" on every past action (`web/app/why.js`, `docs/product/A11Y_RESEARCH.md`): the contract's checks in order (✓, ✗, not reached) plus what changed, from the event records. CI drift test, e2e passing on the ✗ and handover paths, axe 0 with panels open. It exposed and led to fixing F24 (D30), 84/84. New playground scenario "The creator comes back too late".

**I2-8 result (cycle 39):** R3 "a project in a link": Share link in the playground bar, `/app/open.html` with a summary and an explicit open, nothing uploaded (fragment), every input validated (`web/app/share.js`, shared with Import), wizard length limits. CI tests 9/9 in `app/`, e2e cross-context, axe 0. Two directions are now built and tested (R1, R3). Gap: R2 not built.

## Iteration 1 (complete)

The development stages come from MANDATE §3. They do **not** replace Flow.Sol's original milestones (see the bottom of this file).
Rules: at most 5 substantial consecutive cycles per stage, then advance. Temporary gaps are allowed and are listed per stage. After Stage 10, review the whole and return to stages with gaps.
The machine-readable mirror shown on the product page is `content/progress.json`. Keep the two consistent.

Status values: `not started` · `in progress` · `awaiting approval` · `done (gaps)` · `done`

| # | Stage | Status | Cycles |
|---|---|---|---|
| 1 | Study: project, vision, need, sources | done (approved, D10) | 1 |
| 2 | Capability map | done | 2 |
| 3 | End-to-end product page | done (gaps): v2 live, concepts A to C kept, direction open (D22) | 4 |
| 4 | Review of existing functionality | done | 2 |
| 5 | Entrepreneur flow: polish and accessibility | done (gaps) | 2 |
| 6 | Investor flow: polish and accessibility | done (gaps) | 2 |
| 7 | Code quality, reliability, security | done (gaps) | 2 |
| 8 | Documentation, guides, illustrations | done (gaps) | 3 |
| 9 | Full project lifecycle simulation | done (gaps) | 1 |
| 10 | Polish the whole, close gaps | done (gaps accepted or assigned) | 3 |

---

## Accessibility principles across stages (MANDATE §12, added 2026-12-02)
| Stage | What the principles add |
|---|---|
| 3 Product page | **Reopened** for experience v2: a five-second hero, an interactive funding simulator, entrepreneur and supporter perspectives, technical detail moved into collapsible sections, plain-language risk summary |
| 5 Entrepreneur flow | The simulator's entrepreneur role covers the journey visually (create, sell, close, withdraw, next milestone, complete) |
| 6 Investor flow | The simulator's supporter role covers buying, where the money is, and the safeguard. Today's contract and the next version can be compared side by side |
| 8 Docs and guides | Guides are written for non-technical readers, with visuals first |
| 9 Simulation | The full lifecycle is explorable interactively, not only as a trace |
| 10 Polish | A five-second test and a plain-language review of the whole page. New experience directions may be proposed here, beyond the current alternatives (MANDATE §14) |

## Stage 1: Study
- **Goal:** Understand the vision, the need, the mechanics and the state of the sources.
- **Tasks:** Read the source site, the repository, the contract, deployment data, Git history and the lab page. Record the vision, need, mechanics, deployment facts and gaps.
- **Outputs:** `FINDINGS.md` §S1 (S1.1–S1.7). Stage 1 conclusions on the product page.
- **Completion criteria:** Every primary source was read or recorded as inaccessible. Vision and need are stated with quotes. Contract mechanics are mapped. Gaps are listed with impact. Conclusions are submitted for owner approval on the website.
- **Status:** Done in cycle 1. **Approved by the owner** (D10), subject to practical verification of the contract findings in Stage 4.
- **Gaps:** Live on-chain state was not read (no RPC host in the environment, BLOCKERS B4). Lab management documents are not yet available (B2). Lab media assets were not downloaded.

## Stage 2: Capability map
- **Goal:** One map of all existing capabilities (contract functions, guides, site features, tooling) and how they relate, per role.
- **Tasks:** Classify every contract function by role (anyone, owner, internal) and lifecycle step. Map site and guide features to those functions. Map dependencies (wallet, Remix, DEX, RPC). Mark each capability: works / partial / missing against the vision.
- **Outputs:** `docs/product/CAPABILITIES.md`. A "Capabilities" section on the product page that reflects it.
- **Completion criteria:** Every public and external function and every guide step appears exactly once with role, step and status. Gaps link to FINDINGS.
- **Status:** Done in cycle 2 (`docs/product/CAPABILITIES.md`). Criteria met for the deployed contract and the guide.
- **Cycle 25:** The template v0.2 capability delta was added (`CAPABILITIES.md` §7): 10 functions and events added, none removed, 7 behavior changes, open items listed. Stage 2 gap closed.
- **Gaps (temporary, closed in cycle 25):** Template-version capabilities are mapped when a template version exists. Allocation-vs-supply check in `addMilestone` and the `transferOwnership` timestamp behavior are marked 🔬, to be confirmed by Stage 4 tests.

## Stage 3: End-to-end product page
- **Goal:** A professional product page that makes it clear at once what Flow.Sol is, the problem, how it works, the capabilities, and the entrepreneur and investor journeys. Includes the lab "in development" notice and collapsible stage sections.
- **Tasks:** Complete the frame (done in v1), then fill gaps: lifecycle diagram, role journeys, honest limitations, live-deployment facts, FAQ, links to guides. Accessibility (semantic HTML, contrast, keyboard, mobile).
- **Outputs:** `web/index.html`, `web/assets/*`, built into `site/`.
- **Completion criteria:** All five questions of MANDATE §5 are answered above the fold or within one scroll. Stage sections show number, cycles, outputs and conclusions. No raw work log. Passes a basic accessibility check. Live URL verified.
- **Progress (cycle 3):** Criteria met except live on-chain figures (B4). FAQ, audit archive links, mobile and basic accessibility pass done. 
- **Cycle 9 (experience v2):** Page rebuilt per MANDATE §12. Five-second hero with role entry points, three-picture explainer, interactive simulator (`web/assets/sim.js`: supporter and creator roles, live-today vs. next-version switch, money location, the inactivity scenario), role cards with collapsible journeys, plain-language risk cards with the full tested list collapsible, "Under the hood" collapsibles for all technical material. Checked in Playwright (no JS errors, the simulator flows behave as the contract rules say, no mobile overflow). Remaining: a five-second test with real people (outside agent capability, so it's an owner check), a visual diagram of the money flow, and a simulator scenario for over-sized milestones.
- **Cycle 16 (concepts, MANDATE §13):** Three alternative experience concepts published under `web/concepts/` with a comparison page. A: "Step into their shoes", an interactive story (play Maya the creator or Sam the supporter, branching choices, reality checks). B: "The trail", a scroll journey with stations and a live coin vault. C: "The workbench", a planning tool (build your own plan, supporter preview, plan checks, stress test). All three: same tested rules, a today vs. next version switch, risks disclosed, no JS errors, no mobile overflow. Experience v2 preserved unchanged as the baseline. Awaiting the owner's choice (D22).
- **Status (cycle 5):** Done with gaps. The review pass is complete and the page reflects test-verified findings. Gap: live on-chain figures (B4). Journey guides belong to Stages 5, 6 and 8.

## Stage 4: Review of existing functionality
- **Goal:** Verify the behavior of 0.1.68 against the vision, by tests rather than by reading only.
- **Tasks:** Set up a local toolchain (no mainnet). Compile the unchanged 0.1.68 source. Write behavior tests for every function. Confirm or refute F1–F6.
- **Outputs:** A test suite for the deployed version (`test/`). A findings update.
- **Completion criteria:** Every public function is covered. F1–F6 are each confirmed or refuted by a test.
- **Progress (cycle 4):** Toolchain in `testing/`, CI in `.github/workflows/tests.yml`. Provenance confirmed (bytecode match). F1–F6 and F12–F16 confirmed. New F17 and F18 confirmed. 17 of 17 passing. 
- **Status (cycle 5):** Done. Every public function is covered, 22 of 22 passing. New findings F19 and F20.

## Stage 5: Entrepreneur flow
- **Goal:** An entrepreneur can define, deploy (test networks only for us), manage and close milestones without wei arithmetic or Remix expertise.
- **Tasks:** Define the entrepreneur journey. Remove friction (F10). Template configuration guide. Address F1 in the template (funds release) as a proposal for a new template version, without touching the deployed contract.
- **Outputs:** Entrepreneur guide. Template improvements on a branch-free path in `main` (new versioned file, the original preserved).
- **Completion criteria:** Each journey step has a documented, tested way to do it.
- **Progress (cycle 6):** Journey documented (`docs/product/ENTREPRENEUR_JOURNEY.md`). Template v0.2 with F1, F12, F19 and F13 fixed and tested. Remaining: configuration table and pre-flight checklist (steps 2 and 4), and an executable local walkthrough for steps 3–9.
- **Status (cycle 7):** Done with gaps. Configuration table and pre-flight checklist added. Runnable walkthrough (`testing/scripts/walkthrough-v0.2.js`) shown on the page. Gap: the guide rewrite for non-developers moves to Stage 8.

## Stage 6: Investor flow
- **Goal:** An investor can understand a project, check milestone terms and evidence, buy, and track holdings simply and safely.
- **Tasks:** Define the investor journey. Clear unit display (POL and FLW, not wei). Risk disclosure (F1–F4). Address F2 and F3 in the template.
- **Outputs:** Investor guide. Read-only project view design.
- **Completion criteria:** Each journey step has a documented, tested way to do it, with risks disclosed.
- **Progress (cycle 8):** Journey documented. Template fixes for F2, F3, F16, F5 and F18 tested. Remaining: a plain-language guide to reading milestone data (Stage 8), and investor-side steps in the walkthrough (Stage 9).
- **Status (cycle 10):** Done with gaps. Recorded scenario B (silent creator) on the page. T1 disclosed. Gap: the guide to reading milestone data moves to Stage 8.

## Stage 7: Code quality, reliability, security
- **Tasks:** Test coverage for the template. Static analysis. Fix F5 and F6. Consistent OpenZeppelin version. Review against common vulnerability classes.
- **Completion criteria:** All tests pass in CI. No high-severity analysis findings remain open.
- **Progress (cycle 11):** Slither triaged (no actionable high or medium issue). F14, F15 and the `uint2str` cleanup done in the template. Gas measured, T2 open. Remaining: T2 optimization, Slither in CI, coverage report.
- **Status (cycle 12):** Done with gaps. T2 optimized (accepted cost), Slither gate and tests in CI, coverage measured. Gap: template branch coverage 67.8%, moved to Stage 10.

## Stage 8: Documentation, guides, illustrations
- **Tasks:** Rewrite the source-site guide steps 1–6 into maintained docs. Replace deprecated networks (F8). Diagrams.
- **Completion criteria:** A new user can go from zero to a test-network deployment using the docs alone.
- **Progress (cycle 13):** Two visual guides in plain language published on the site: `web/guide-creators.html` (6 steps: plan, set up with a plain settings table, practice with current test networks, launch checklist, run milestones, complete) and `web/guide-supporters.html` (5 steps: read a milestone with an example card, wallet, buy, follow, safeguard, plus plain risks). Linked from the product page. Remaining: a step-by-step deployment walkthrough on a current test network for non-developers (needs tool screenshots, which the agent environment can't produce for Remix or MetaMask), and illustrations of the money flow.
- **Progress (cycle 14):** Money-flow illustration (`web/assets/money-flow.svg`, today vs. next version) added to the product page and the creator guide. Remaining: the first-test-deployment guide for non-developers.
- **Status (cycle 18):** Done with gaps. `web/guide-deploy.html` covers a first practice deployment with no coding (wallet, practice network, faucet, Remix, compile, deploy, one full cycle), with annotated diagrams instead of screenshots. It's linked from the creator guide. Its button sequence is verified by a test (`Docs check` in `template-v0.2.test.js`). Gaps: network and faucet names weren't verified live from this environment (flagged in the guide), and the 18-decimal inputs are still hard (an entrepreneur-flow item for Stage 10).

## Stage 9: Lifecycle simulation
- **Tasks:** A scripted simulation of a full project (at least 3 milestones, as the original guide recommends) on a local chain: define, activate, buy, close, add, repeat, complete. Publish the trace as an interactive or visual walkthrough.
- **Completion criteria:** The simulation runs in CI and its output is shown on the product page.
- **Status (cycle 19):** Done with gaps. `testing/scripts/lib/lifecycle.js`: 3 milestones (90k at 2.72, 30k at 3.264, 60k at 4), 12 supporters with random purchases inside the 50-coin cap, a resale, an over-sized milestone rejected, close and withdraw per milestone, then completion. After every step it checks that the contract balance equals locked plus released funds, and that the token supply is conserved. CI runs 3 seeds (`test/lifecycle.test.js`). The seed-42 summary is on the page under "Recorded runs". Gap: the interactive simulator wasn't extended, because of the design freeze (D21).

## Stage 10: Polish and gap closure
- **Tasks:** Review the whole against MANDATE §1. Close or explicitly accept the remaining gaps.
- **Progress (cycle 20):** `docs/product/WHOLE_REVIEW.md` (state, gaps G1–G11 with status, new experience proposals P1–P4). Template branch coverage 67.8% → 82.2%, functions 100% (4 new revert-path tests, 49/49).
- **Progress (cycle 21):** P4 built: `web/tool-amounts.html` with exact decimal conversion (`web/assets/amounts.js`, tested against ethers, 52/52) and checks for the purchase cap and price floor. The values for 30,000 tokens at 3.264 equal the example in the original source comment. G4 resolved.
- **Status (cycle 22):** Done. Plain-language pass with an 11-term glossary on all pages. Every remaining gap is accepted, disclosed or assigned (WHOLE_REVIEW §2). The post-Stage-10 loop begins.

---

## Flow.Sol original milestones (not replaced by the stages above)
From the deployed contract and source site:
- **Milestone 0, "Contract Launch"** (constructor): 90,000 FLW at 2.72 POL. "Establishing the foundational process, developing the smart contract to support milestone-based funding, writing a comprehensive user guide covering deployment, usage, and governance, executing initial marketing efforts to attract early adopters, and designing the first version of the project's logo and branding elements."
- **Example milestone #2 in the source code comment** (`addMilestone` usage): 30,000 FLW, "Making token purchasing more accessible": purchasing via third-party intermediaries by credit card, a guide for it, refining the project page guide. 🔬 The lab observation (29,999 FLW remaining in the unfinished milestone) suggests a 30,000 FLW milestone is live. Not verified on-chain.
- Versioning convention (source site): 0.1.0 at the first milestone deliverable, 1.0.0 at project completion, patch versions within a milestone. The guide recommends at least three milestones before 1.0.0.
