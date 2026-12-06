# Whole review, iteration 21 (I21-3)

Cycle 107, 2026-12-06. Iteration 21 ("the end-state questions, put to the owner", cycles 101 and 106, D53), plus HQ dispatch `hq-flowsol-20261204-a` (cycles 102–105, D54–D56), which ran inside it. Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I21-1 The brief | Done | `docs/product/END_STATE_OPTIONS.md`: Q1 (F30), Q2 (F31), Q3 (F32), options A–C in words, no Solidity; BLOCKERS D53 (non-blocking) |
| I21-2 Where people meet it | Done | Creator guide (180-day tip, "Complete the project"), supporter guide (safeguard step); `end-state-links.test.mjs` |
| HQ `flowsol-sandbox-version-label` | Done, cycle 103 | Chooser and app banners name each story's contract; e2e `hqv` |
| HQ `flowsol-publisher-page-version` | Done, cycle 104 | Footer and `state.json` `page_version`; `page-version.test.mjs`; deployed check `482b264` |
| HQ `flowsol-owner-stage-signoff` | Done, cycle 105 | Shared labels; green only with D10; `stage-labels.test.mjs`, e2e `stg`; deployed check `369098e` |
| HQ verification | **Pending** | The HQ brief still showed "Awaiting acknowledgement" for all three at 01:32 UTC on 2026-12-06 |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors found in iteration 21
| Cycle | Error | Caught by |
|---|---|---|
| before 102 | HQ dispatch `hq-flowsol-20261204-a` went unread for about a day: step 3 of the cycle procedure named the lab page, and cycles read it only for mirroring (L1) | HQ's Control Map, shown to the owner; AGENTS.md step 3 now names the brief (D54) |
| 103 | The first e2e check for version labels expected "next version (template 0.2" in the banner, which says "next version of the contract (template 0.2" | The check itself failed; regex corrected before commit |
| 105 | The new per-stage approval line reused the class `approval`, already the owner-decision box | Own 390 px screenshot before commit |
| before 107 | Nine general sentences said control goes to "the largest holder". On the next version the handover leaves the owner out: in the story "The creator goes silent" Maya (creator) holds 1,720 tokens and control goes to Sam with 286. Pages: product page, both guides, compare, check, two story descriptions, one story step, one handover note in the explanations | This review (neighbour check, D46), replayed on the configurable bytecode |

## 3. Checked in this review (D46)
| Check | How | Result |
|---|---|---|
| "The largest holder" in general sentences | Replayed `silent`, `latereturn`, `grab`, `healthy` on the configurable bytecode and read the owner and token balances | Silent: Sam (286) gets control, Maya holds 1,720. Late return: Sam (200). Grab: the creator keeps 7,860 and the handover leaves her out. Wording now "the largest holder other than the owner/creator" in all 9; tests renamed where they quote it. On 0.1.68 the owner is not left out (`owner-clock.test.mjs`), so the 0.1.68 note ("top supporter on the contract's list") is unchanged. F25 (stale list) stays disclosed where it was |
| Case-specific "largest holder" sentences | Read in context: compare "sold" (Avi), `supply-claims` (Sam, "after the owner") | True as written; unchanged |
| Page version rule | Cycles 105–107 raised it (0.2.0, 0.2.1, 0.2.2) | Followed; still not enforced by a test (D55) |
| Stage labels vs the record | Stage 1 green with D10 and its scope; 2–10 amber | Matches DECISIONS; no other owner decision names a stage |

**Why the I20 inventory missed the "largest holder" sentences:** its files are the sandbox app (`web/app/`). The product page and the guides are not in it, and most of these sentences have no predictive keyword ("goes to", "passes to"). Accepted limit of a wording-based finder, but the product page and guides are where most first-time readers start.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-HQ-VERIFY | HQ has not yet verified the three tasks | HQ's step; the brief is read every cycle (AGENTS.md step 3) |
| G-GUIDE-CLAIMS | The prediction inventory covers the apps, not the product page or the guides; this review found nine imprecise handover sentences there and in the apps by hand | **Iteration 22** |
| G-PV | Raising `page_version` is a procedure step, not a test | Accepted (D55) |
| G-END (D53), G-PS1 (D29), G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F, G-T1 | As before | Unchanged; G-END now waits for the owner (BLOCKERS) |

## 5. Iteration 22 plan (agent proposal, within MANDATE §15 authority)
Goal: **every claim a first-time reader meets has a source.**
1. **I22-1 The inventory, widened:** the product page and the four guides join `PREDICTIONS.md`, and the finder also catches "goes to", "passes to" and "hands control to", which are the phrasings of the handover. Each sentence gets a source (test, copy, past, other) or is listed "none".
2. **I22-2 Close the "none" rows:** each one gets a test, a rewrite or a correction.
3. **I22-3 Whole review, iteration 22.**
