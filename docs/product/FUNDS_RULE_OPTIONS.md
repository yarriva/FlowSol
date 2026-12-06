# Funds release rule: options (G1)

**Status:** the owner selected C for future template versions on 2026-12-06 (D25). The duration, objection threshold and resolution were not specified. Options for those three are in `OBJECTION_WINDOW.md` (cycle 116). The options below are the original proposal. Template v0.2 is unchanged. The deployed contract is unchanged.
**Question:** in template v0.2, closing a milestone releases its funds and the owner can withdraw them immediately (D19). Closing is the owner's own decision, and nothing on-chain proves delivery. Should supporters get any protection between "closed" and "paid out"?

## Options
| | A · Immediate (current v0.2, D19) | B · Release delay | C · Supporter objection window |
|---|---|---|---|
| Rule | Close → funds withdrawable at once | Close → funds withdrawable after a fixed delay (prototype: 7 days) | Close → a window (e.g. 7 days) during which holders of that milestone's tokens can object. Enough objections, by weight, block the release and return the funds |
| What supporters gain | Transparency only | Time to see the delivery and react publicly. **No on-chain recourse** | A real on-chain veto over an unjustified close |
| What creators pay | Nothing | Cash arrives a week later | Cash arrives later, and a coordinated group could hold funds back |
| Complexity | Lowest | Very low: 1 state variable, 2 lines of logic | High: objection accounting, a weighted threshold, refunds to many buyers, snapshotting balances (tokens move) |
| New risks | Unjustified close then immediate withdrawal | A second close restarts the delay for everything released (prototype design) | Griefing, vote buying, gas-heavy refunds, unclear "delivery" judged by token holders |
| Status | Implemented and tested in v0.2 | **Prototype built and tested:** `templates/v0.2-proposal-delay/FlowSol.sol`, `testing/test/proposal-delay.test.js` (2 tests pass) | Sketch only, not built |
| Fits the original vision? | Yes: "unsold tokens go to the entrepreneur only after completing a milestone", applied to money | Yes, with a small extension | Partly: the source commitment says governance should be "increasingly transferred to investors where applicable" |

## Option B prototype: what was verified
- Withdrawal reverts with "Release delay has not passed" until 7 days after the close, and succeeds afterwards (tested at 7 days minus 10 s and plus 10 s).
- A second close during the delay restarts it for all released funds (tested). A per-milestone release time would avoid that, at the cost of one more mapping.
- Everything else in v0.2 is untouched. The prototype is a separate file, marked `G1-B` at each change.

## Option C sketch (not built)
- Record each milestone's purchases per buyer (`purchasedBy[milestone][buyer]`) instead of relying on current balances, because tokens move.
- During the window, a buyer can call `object(milestone)`. Objections are weighted by the tokens that buyer purchased in that milestone.
- If objections exceed a threshold (e.g. 50% of the sold tokens), the release is cancelled, the milestone is reopened or marked failed, and buyers can claim refunds pro rata (a pull pattern, so there's no unbounded loop).
- Needs about 4 functions, new events, and a substantial test suite, including griefing and transfer edge cases.

## Original recommendation (prior to D25)
Option **B with a per-milestone release time** is the smallest change that gives supporters a visible "cooling-off" period without new governance risks. Option **C** is the only one that adds real recourse. It's a larger design decision about who judges delivery, and it should be decided with that in mind. Existing v0.2 uses option A. See D25 for the subsequent decision about future templates.
