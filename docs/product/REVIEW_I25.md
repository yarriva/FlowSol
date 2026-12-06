# Whole review, iteration 25 (I25-4)

Cycle 117, 2026-12-06. Iteration 25 ("the owner's choices", cycles 114–116, D60). Reviewed against MANDATE §1, §15 and §16. Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I25-1 D22 inventory and plan | Done (cycle 114) | `docs/product/D22_PROMOTION.md` |
| I25-2 Concept D's comparison opens `/` | Done (cycle 115), corrected here | `web/index.html#compare`, `web/assets/compare.js`; e2e block `vs`; D61 |
| I25-3 D25 design brief | Done (cycle 116) | `docs/product/OBJECTION_WINDOW.md` |
| Owner's D25 choices (weighting, length, threshold, outcome, ending during a window, Solidity) | **Waiting for the owner** | `OBJECTION_WINDOW.md` §7; D60 |
| Evidence from people | **None** | No person has used the new main page; no screen reader was run |

## 2. Weaknesses found in the agent's own iteration-25 work, and what was done
| Weakness | Consequence | Done in this cycle |
|---|---|---|
| The two story cards were one `aria-live` region | A screen reader user dragging the slider would hear both cards, about 60 words, on every one of 12 steps | The live region is removed from the cards. The slider carries a one-line `aria-valuetext` ("Month 9. Typical campaign: $10,000 gone. Flow.Sol: $3,000 released · $3,500 locked."), read as its value. A hidden live region speaks the full story only when the switch is pressed. The e2e `vs` block checks both texts and that `#vs-say` is the only live region in `#compare`. Still not checked with a real screen reader |
| Concept D omitted that the new owner after a handover can close the open milestone and collect its money | A reader of the comparison would think song two's money stays locked for good | Fixed on `/` in cycle 115 (D61). The concept page keeps D's text: it is frozen except for factual errors, and the omission is incomplete rather than false |
| `/` now says "anyone can hand control" in the comparison and "any supporter can hand control" in the supporter guide section (`#roles`) | Two wordings on one page | Accepted: both are true; the guide section is addressed to supporters. Recorded so a later edit doesn't treat one as a correction of the other |
| The comparison uses pretend **dollars**; the rest of the site and the sandbox use pretend **coins** | A reader may expect dollars in the sandbox | Accepted for now: D22_PROMOTION lists the currency as not decided by the plan; the owner can change it |
| The hero picture was removed | Its text alternative (three steps: delivered, open and 64% funded, next) is gone | The comparison's Flow.Sol lane and cards show the same states; the picture is in Git history (D61) |
| The D25 brief's examples might be read as recommendations | The owner's choice could be steered | Labelled "examples, not recommendations"; §7 lists the six choices without an order of preference |

## 3. Checked in this review
| Check | How | Result |
|---|---|---|
| Every claim in the comparison about the next version | Read `templates/v0.2-committed/FlowSol.sol`: `INACTIVITY_THRESHOLD = 180 days`; `triggerInactivityTakeover` has no caller check; `_topEligibleInvestor` skips the owner; closing makes funds withdrawable (`withdrawReleasedFunds`) | Matches the text |
| Section ids linked from guides, RSS and HQ | e2e `vs` block, at 1280 and 390 | All present |
| Accessibility | axe on 14 pages at 1280 and 390 | 0 violations |
| Keyboard | e2e: arrow keys move the slider; Enter presses the switch | Works |

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-D25 | Six choices in `OBJECTION_WINDOW.md` §7 | Owner |
| G-SR-VS | The comparison has never been heard through a screen reader | Open; joins G-SR |
| G-PS1-MATRIX | The action matrix doesn't cover P-S1 (REVIEW_I23 §4) | **Iteration 24 resumes** (D62) |
| G-CURRENCY | Dollars in the comparison, coins elsewhere | Owner, if wanted |
| G-END (D53), G-PS1 (D29), G-PERSON, G-SR, G-SAY, G-LIVE, A11Y-F, G-T1 | As before | Unchanged |

## 5. Next
Iteration 24 ("the proposed fix, action by action", D59) was deferred by D60 for the owner's choices. With I25-1 to I25-3 done and D25's parameters waiting for the owner, it resumes (D62): I24-1 P-S1 in the action matrix, I24-2 where it differs, I24-3 review.
