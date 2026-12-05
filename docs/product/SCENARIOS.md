# Scenario library: use cases, failures, security, economics (I2-6)

Cycle 34 (2026-12-03). Every scenario is a passing test in `testing/test/scenarios.test.js`, run on the configurable template (the sandbox logic, the same as v0.2). Each is labeled **E** (expected, by design), **R** (a risk to disclose) or **G** (a gap where the template's safeguard doesn't achieve its purpose).

| # | Scenario | What happens (tested) | Class | Why it matters | Response |
|---|---|---|---|---|---|
| S1 | **Last-moment capture** | After 180 days of owner silence, a newcomer buys 200 tokens and immediately takes control, ahead of a supporter who held 100 for months | **G** | The safeguard is meant to protect committed supporters. It can be captured by whoever buys most at the end. The captor can then withdraw the earlier supporters' money (FINDINGS F27) | Proposal P-S1 below |
| S2 | **Sock puppet** | The creator closes a milestone (receiving 1,900 unsold tokens), moves them to a second wallet, goes silent, and that wallet wins the takeover | **G** | The creator can keep control through the safeguard itself. The owner exclusion (F3 fix) is bypassed by a transfer | Proposal P-S1 below. Playground scenario added |
| S3 | **Self-dealing** | The creator buys 200 tokens of their own milestone, closes it and withdraws the same money back. The cost is only gas | **R** | "Sold" can be inflated cheaply to fake demand | Proposal P-S3: the supporter app shows the share bought by the owner. Playground scenario added |
| S4 | **Cheaper later rounds** | After a milestone at 1.5, the next one can be priced at 1.0, the floor. A later supporter gets 50% more tokens for the same money | **R** | Early supporters can be diluted down to the floor | Disclose in the wizard and supporter app. Optional rule: non-decreasing prices (P-S4) |
| S5 | **Closing an empty milestone** | All its tokens go to the creator. No money is released | **E** | Allowed, and the console's confirmation already says unsold tokens move to the creator | Show "closed with 0 sold" clearly (done: real-sales display). Cumulative case (cycle 74): story `grab`, the creator ends with 7,860 of 8,000 tokens without a sale; the supporter app's "Where the tokens are" shows the owner's share |
| S6 | **Rounding** | 200 odd-sized purchases: the contract keeps exactly the summed cost, and at most 1 wei per purchase is refunded | **E** | Confirms F21 has no economic effect | None |
| S7 | **Cap economics** | Purchases to sell out: 4,896 (cap 50, price 2.72, 90,000 tokens, the live configuration) · 300 (cap 10, price 1.5, 2,000) · 10 (cap 300) · 2 (cap 1,000). Gas per purchase (comparable table in `testing/test/gas-compare.test.js`): about 160k for the very first purchase into a project, then about 135k for a new buyer and 71k for a repeat buyer (corrected in cycle 37. It said 160–167k for every purchase) | **R** | The live configuration needs almost 5,000 transactions, and their fees, to sell its first milestone | The wizard and amount helper show the purchase count before deployment (done) |

## Proposals (reversible, for later cycles, owner-visible)
- **P-S1 · Rank the safeguard by "committed" tokens:** use `min(tokens bought from the contract, current balance)` per holder. A sock puppet that only received transfers counts 0 (S2). A seller who sold out counts 0 (keeps the F3 intent; not if the seller runs the project at the time, FINDINGS F25, found in cycle 78). Secondary-market buyers get no takeover weight. Optionally ignore purchases made after the inactivity threshold was reached (S1). Prototype as a separate template variant with tests first, then compare against S1, S2 and the randomized ranking test.
- **P-S3 · Show the owner's share of purchases** in the supporter app ("x% of this milestone was bought by the creator's wallet"). It can be computed from `Transfer` events from the contract to the owner's address. A UI-only change.
- **P-S4 · Optional non-decreasing price rule** (`price ≥ previous milestone's price`) as a template setting. A trade-off: it protects early supporters, and it removes the flexibility to lower the price when demand is weak.

## Results of the proposals (cycle 35)
- **P-S1 prototyped** in `templates/v0.2-committed/` (not adopted, not deployed), 7 tests in `testing/test/proposal-committed.test.js`:
  - S2 closed: a wallet that only received transfers has 0 weight, so Sam (the real supporter) gets control. **Not closed (cycle 79, FINDINGS F26):** a second wallet that *buys* before the deadline carries full weight, and the creator gets its money back when closing the milestone.
  - S1 closed: a purchase made after the threshold still buys tokens, but carries no takeover weight.
  - **Residual:** a large purchase just *before* the threshold (day 179) still wins. A minimum holding period would narrow this, at the cost of more complexity.
  - F3 intent kept: a seller loses weight, and a secondary-market buyer gains none. Except a seller who runs the project at the time: the list skips the owner's movements in this variant too (FINDINGS F25 (c), found in cycle 78).
  - Cost (comparable table): first purchase 184,494 vs 159,804 gas (+15%), repeat purchase 78,210 vs 70,620. A transfer to a new holder is *cheaper* (68,718 vs 110,184), because a receiver with no committed tokens isn't ranked.
  - Trade-off to disclose: people who bought on a secondary market can never receive control.
- **P-S3 done** in the supporter app: the open milestone shows the share of sold tokens bought by the wallet that owned the project at the time (computed from the recorded events), and states that a second wallet can't be detected.
- **S4 disclosed:** the supporter app shows the price floor when it's below the open milestone's price. The wizard's floor hint was corrected (it said the floor "protects early supporters", but it only limits how cheap later rounds can be). A plan check shows the possible extra percentage of tokens for later supporters.

## How to reproduce
- Tests: `cd testing && npx hardhat test test/scenarios.test.js`.
- Playground: `/app/play.html` → "A creator keeps control through a second wallet" and "A creator buys their own milestone" (opens the supporter app with the owner's share shown).
- Proposal tests: `npx hardhat test test/proposal-committed.test.js`.
