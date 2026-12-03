# Whole review, iteration 5 (I5-3)

Cycle 54, 2026-12-03. Iteration 5 ("today and tomorrow, side by side, on the real code", cycles 52–53, D34) set out to let people see what the contract live on Polygon does differently from the next version. Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I5-1 Same story, two contracts | Done | `/app/compare.html`: three stories on the 0.1.68 bytecode and on 0.2.0. The 0.1.68 source is identical to `contracts/flow_flattened.sol`, the one matched to the live bytecode (FINDINGS, provenance). Node tests on both bytecodes, e2e, axe |
| I5-2 Link it | Done | 5 links from the home page and both guides, each opened by e2e |
| Evidence from people | **None yet** | Unchanged from REVIEW_I4 |

## 2. Claims re-read against the 0.1.68 source (this review)
| Claim on the page | Checked | Result |
|---|---|---|
| "Today, the money stays locked in the contract: no way to pay it out, not even to the creator" | The only coin transfer in 0.1.68 is the refund of an overpayment | Holds |
| "Today, a project can't be marked complete" | 0.1.68 only ever sets the project status to Active or Inactive | Holds |
| "Today, nothing can be done" when the creator goes silent | 0.1.68 runs the handover inside the creator's own actions (F2) | **Incomplete. Fixed.** The story stopped before the creator came back, so it hid how today's handover actually happens |

**The fix:** the silent story now has a fourth step, "Maya comes back and marks the first milestone as done". On the real 0.1.68 bytecode her action goes through: the milestone closes and she receives its 89,990 unsold tokens. In the same call, control passes to Sam and the project is paused. On 0.2.0 she is refused, because Sam already took over. A new Node test pins the 0.1.68 behavior: the close completes, the handover event fires, and the creator's token balance changes. The summary text says this now.

**The cause:** the stories were written from the next version's point of view ("which action exists?"), not from what today's contract does over the same time. A step that exists in both contracts can still behave very differently.

## 3. The agent's own errors in iteration 5
- Cycle 52: the incomplete silent story (above). It was published for two cycles and caught by this review's source re-read, not by a test. The tests checked what the story did, not whether the story was complete.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-STORIES | Two more real differences have no story yet: today's contract accepts purchases while the project is paused (F16), and today's handover ranking doesn't follow a sale (F3) | **I6-1** |
| G-SIM | The home page's simplified simulator states today-vs-next facts in its own code (`assets/sim.js`), with no check against the real bytecodes. It agrees with the source today (re-read this cycle), but it could drift | **I6-2** |
| G-PERSON, G-SR, G-SAY, G-PS1, G-D22, G-LIVE, A11Y-F | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 6 plan (agent proposal, within MANDATE §15 authority)
Goal: **no claim about today's contract without the real code behind it.**
1. **I6-1 Two more stories:** "buying while the project is paused" (F16) and "the top supporter sold their tokens" (F3). Each story runs over the same span of time on both contracts, including the step after the obvious one. Node tests on both bytecodes, e2e.
2. **I6-2 Check the simple simulator against the real code:** a test that plays each "Live today" and "Next version" message in `assets/sim.js` on the matching bytecode and fails if they disagree.
3. **I6-3 Whole review, iteration 6.**
