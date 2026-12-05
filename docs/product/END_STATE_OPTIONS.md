# End-state questions: options for the owner (I21-1)

**Status:** questions for the owner (cycle 101, 2026-12-05). Nothing here changes a contract: the next version's template (v0.2.0) and the deployed 0.1.68 contract are unchanged, and no Solidity has been written for any option below. Options are described in words only.
**Source:** FINDINGS F30, F31, F32, found by the action matrix (`docs/product/ACTION_MATRIX.md`, iteration 18). The apps already warn about each; this brief asks whether the template should behave this way.

How to read the "what happens" rows: each is a result of running the compiled contract in the sandbox, pinned by the test named. "Observed" means seen in runs; the Solidity source was not read for this brief, so each "size of change" is an estimate from behaviour, not from the code.

## Q1 (F30): ending a project while a milestone is paused locks that milestone's coins
| | |
|---|---|
| What happens | On the next version, marking a project completed or archived is refused while a milestone is open, but allowed while one is paused. Afterwards the paused milestone can't be reopened, closed or collected, the status can't go back, and the handover is refused. Its coins stay in the contract for good; supporters keep their tokens. `app/test/project-end.test.mjs` (F30), which also tries every state-changing function in the contract |
| Today's contract (0.1.68) | Has no way to mark a project completed, so this can't happen there |
| Who it can harm | Supporters of the paused milestone: their coins go to nobody. The creator: money for delivered work in a paused milestone is lost too |
| How it can happen | By mistake (pause, then end the project), or on purpose by a creator who would rather nobody gets the money |
| What the apps do now | The console's confirmation names the paused milestone and its coins and says to open and close it first; the supporter app says when coins are locked this way (cycle 92) |

**Options (words only):**
| | A · Keep, warn (current) | B · Refuse to end while a paused milestone holds coins | C · On ending, send a paused milestone's coins somewhere |
|---|---|---|---|
| Rule | As now | Ending is refused, as it already is for an open milestone | The coins go to the owner, or back to that milestone's buyers |
| Supporters | Rely on the creator reading the warning | Coins can't be locked by ending; the creator must open and close, or leave the project running | To the owner: paid for work that wasn't confirmed delivered. Back to buyers: a refund, which the template has no mechanism for today |
| Creators | Can end at any time | One more step before ending | To the owner: simplest. Refunds: per-buyer records, since tokens move |
| Size of change | None | Small: one more condition where the open-milestone check already is | Owner: small. Refunds: large, with the same design questions as option C in `FUNDS_RULE_OPTIONS.md` |

## Q2 (F31): only "I'm still active" restarts the 180-day count
| | |
|---|---|
| What happens | On 0.1.68, v0.2.0 and the proposed fix (P-S1), adding, closing, pausing or opening a milestone, collecting, marking completed and handing the project over leave the count unchanged; only `updateOwnerLastActivity` restarts it. A handover requested by a supporter does restart it for the new owner (ACTION_MATRIX: after a handover, a new request is refused "Owner is not inactive"). `app/test/owner-clock.test.mjs` |
| Consequence | A new owner by `transferOwnership` inherits the old count. Handed a project after 181 silent days, they lose control at once (next version: any supporter can ask; 0.1.68: their first add or close hands control over), unless they confirm first. A creator who works on milestones every week but never presses "I'm still active" is "inactive" after 180 days |
| Who it can harm | Creators and new owners who take their own visible work as activity |
| What the apps do now | The console shows when the count was last restarted and says only "I'm still active" restarts it; the handover confirmation says what the new owner inherits (cycles 93–94) |

**Options (words only):**
| | A · Keep (current) | B · Every owner action counts as activity | C · Handing the project over restarts the count |
|---|---|---|---|
| Rule | As now | Any owner action restarts the count | `transferOwnership` restarts it for the new owner |
| What it protects | One explicit signal; nothing else can keep a project "alive" by accident | A creator who is plainly at work is never taken over | A new owner gets a full 180 days |
| What it risks | Working creators lose control for missing one button | Small actions (pausing and reopening a milestone) keep control without delivering anything. The interplay with F29 also changes: on the next version, adding or closing after 180 days hands control over *instead*; that rule would have to be checked against this one | A silent owner can hand the project to a friend every 179 days, and the safeguard never comes due. Today that relay doesn't help, because handing over doesn't restart the count |
| Size of change | None | Small, but touches every owner function | Small |

## Q3 (F32): ending the project after 180 days blocks the handover
| | |
|---|---|
| What happens | On the next version and P-S1, after more than 180 days of owner inactivity, marking the project completed or archived is not replaced by a handover (unlike adding or closing, F29): it happens, the owner keeps control, and every later request is refused "Project is closed". The owner can do this even with a milestone open, by pausing it first. `app/test/project-end.test.mjs` (F32) |
| Who it can harm | Supporters who were about to ask. With a paused milestone it also locks its coins (Q1). With every milestone closed and collected, what is lost is control of a finished project; this brief doesn't measure what that is worth |
| How the safeguard table shows it | Case "The creator comes back after 180 days and ends the project first"; asking as soon as 180 days pass prevents it (`safeguard-table.test.mjs`) |
| What the apps do now | The console warns before ending, when a request would work; the supporter app says it at 150+ and 180+ days (cycles 94–95, 99) |

**Options (words only):**
| | A · Keep, warn (current) | B · After 180 days, ending hands control over instead | C · Ending is refused while a handover is due |
|---|---|---|---|
| Rule | As now | Ending behaves like adding or closing do now on the next version (F29) | The owner must first confirm activity, then end |
| Supporters | Must ask before the creator returns | The safeguard can't be closed off by ending | Same protection; nothing happens without the owner first confirming |
| Creators | Can end at any time | A returning creator who tries to end loses control | One more step, and confirming restarts the count, so a returning creator can still end |
| Note | — | Consistent with F29 | Under C a returning creator confirms and then ends, so supporters are protected only until the creator comes back. The same is true of adding and closing today: confirming first avoids the handover |

## What these questions share
Each is a rule about what an owner can do once they have been away for 180 days, or at the end of a project. Q1 and Q3 compound: a creator who returns after 180 days can pause, end, and leave a milestone's coins locked with no handover possible. Q2 decides what "away" means.

## What the agent can't judge
- How often real creators would end a project with a milestone paused, or work for months without pressing "I'm still active". No evidence from people yet (G-PERSON).
- Whether control of a finished project has value to supporters (Q3 with every milestone closed).
- How the options interact with the funds release rule (`FUNDS_RULE_OPTIONS.md`, D25) and the handover ranking (D29).
