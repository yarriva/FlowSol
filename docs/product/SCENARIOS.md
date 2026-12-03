# Scenario library: use cases, failures, security, economics (I2-6)

Cycle 34 (2026-12-03). Every scenario is a passing test in `testing/test/scenarios.test.js`, run on the configurable template (the sandbox logic, the same as v0.2). Each is labeled **E** (expected, by design), **R** (a risk to disclose) or **G** (a gap where the template's safeguard doesn't achieve its purpose).

| # | Scenario | What happens (tested) | Class | Why it matters | Response |
|---|---|---|---|---|---|
| S1 | **Last-moment capture** | After 180 days of owner silence, a newcomer buys 200 tokens and immediately takes control, ahead of a supporter who held 100 for months | **G** | The safeguard is meant to protect committed supporters. It can be captured by whoever buys most at the end | Proposal P-S1 below |
| S2 | **Sock puppet** | The creator closes a milestone (receiving 1,900 unsold tokens), moves them to a second wallet, goes silent, and that wallet wins the takeover | **G** | The creator can keep control through the safeguard itself. The owner exclusion (F3 fix) is bypassed by a transfer | Proposal P-S1 below. Playground scenario added |
| S3 | **Self-dealing** | The creator buys 200 tokens of their own milestone, closes it and withdraws the same money back. The cost is only gas | **R** | "Sold" can be inflated cheaply to fake demand | Proposal P-S3: the supporter app shows the share bought by the owner. Playground scenario added |
| S4 | **Cheaper later rounds** | After a milestone at 1.5, the next one can be priced at 1.0, the floor. A later supporter gets 50% more tokens for the same money | **R** | Early supporters can be diluted down to the floor | Disclose in the wizard and supporter app. Optional rule: non-decreasing prices (P-S4) |
| S5 | **Closing an empty milestone** | All its tokens go to the creator. No money is released | **E** | Allowed, and the console's confirmation already says unsold tokens move to the creator | Show "closed with 0 sold" clearly (done: real-sales display) |
| S6 | **Rounding** | 200 odd-sized purchases: the contract keeps exactly the summed cost, and at most 1 wei per purchase is refunded | **E** | Confirms F21 has no economic effect | None |
| S7 | **Cap economics** | Purchases to sell out: 4,896 (cap 50, price 2.72, 90,000 tokens, the live configuration) · 300 (cap 10, price 1.5, 2,000) · 10 (cap 300) · 2 (cap 1,000). About 160–167k gas per purchase | **R** | The live configuration needs almost 5,000 transactions, and their fees, to sell its first milestone | The wizard and amount helper show the purchase count before deployment (done) |

## Proposals (reversible, for later cycles, owner-visible)
- **P-S1 · Rank the safeguard by "committed" tokens:** use `min(tokens bought from the contract, current balance)` per holder. A sock puppet that only received transfers counts 0 (S2). A seller who sold out counts 0 (keeps the F3 intent). Secondary-market buyers get no takeover weight. Optionally ignore purchases made after the inactivity threshold was reached (S1). Prototype as a separate template variant with tests first, then compare against S1, S2 and the randomized ranking test.
- **P-S3 · Show the owner's share of purchases** in the supporter app ("x% of this milestone was bought by the creator's wallet"). It can be computed from `Transfer` events from the contract to the owner's address. A UI-only change.
- **P-S4 · Optional non-decreasing price rule** (`price ≥ previous milestone's price`) as a template setting. A trade-off: it protects early supporters, and it removes the flexibility to lower the price when demand is weak.

## How to reproduce
- Tests: `cd testing && npx hardhat test test/scenarios.test.js`.
- Playground: `/app/play.html` → "Sock puppet" and "Self-dealing".
