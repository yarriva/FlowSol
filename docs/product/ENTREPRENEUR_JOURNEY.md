# Entrepreneur journey

Sources: source-site guide ("How It Works", "How to Start" steps 1–6), `docs/product/CAPABILITIES.md`, tested findings (`docs/project/FINDINGS.md`).
Status per step: **today** (deployed 0.1.68 and the original guide) and **target** (template v0.2 plus maintained guides, Stages 5 and 8).

| # | Step | Today (0.1.68) | Friction or gap | Target |
|---|---|---|---|---|
| 1 | Plan the project and the first milestone | Guide step 1: a meaningful milestone, measurable goals, complete before sale | Not recorded on-chain | Same guidance, plus a milestone-terms checklist (title, scope, allocation, price, evidence of delivery) in the guide |
| 2 | Configure the contract | Edit constants in Remix: supply, minimum price, first milestone, commitment, token URI. Prices in wei | Wei arithmetic (F10). Guide names `MIN_TOKEN_PRICE_ETH`, the code has `MIN_TOKEN_PRICE_POL` | A configuration table that converts human values (e.g. "2.72 POL") to the exact constants, with the names used in the code |
| 3 | Test on a test network | Remix and faucets. Guide lists deprecated networks (F8) | Manual. Outdated network list | A scripted local run (`testing/`) the entrepreneur can execute, then a current test network |
| 4 | Deploy | Remix, `initialOwner` = main wallet | Irreversible. No pre-flight checks | A pre-flight checklist, including that the price allows sensible purchase sizes (F17) |
| 5 | Sell the active milestone | Supporters buy directly or on a DEX | Purchases capped at 50 coins per transaction (F17) | Choose the price and cap so that a typical purchase fits one transaction (template configuration) |
| 6 | Close the milestone | `approveFinishMilestone(i)`: unsold tokens go to the owner | **Raised funds can't be withdrawn (F1)** | **v0.2:** closing releases that milestone's funds, and `withdrawReleasedFunds()` pays them to the owner |
| 7 | Publish and activate the next milestone | `addMilestone` (Inactive), then `setMilestoneStatus` | Can over-allocate the supply (F19). Several can be active (F18) | **v0.2:** supply check. Guide rule: one active milestone at a time (F18 is a Stage 6/7 item) |
| 8 | Stay active | `updateOwnerLastActivity()` | Status text counts the wrong period and reverts after 270 days (F13) | **v0.2:** correct countdown, never reverts |
| 9 | Complete the project (1.0.0) | Guide calls `setProjectStatus` | **Function doesn't exist (F12)** | **v0.2:** `setProjectStatus(Completed or Archived)` after the last milestone is closed |

## Template v0.2 money rule (DECISIONS D19)
- Every purchase adds its cost to the active milestone's `milestoneFunds`.
- While a milestone is active, its funds stay in the contract.
- When the owner closes the milestone, its funds are released, and the owner can withdraw them at any time with `withdrawReleasedFunds()`.
- This mirrors the original incentive principle ("unsold tokens are transferred to the entrepreneur only after successfully completing a milestone") for the money as well.
- Not changed in v0.2: the owner still decides when a milestone is complete. Evidence of delivery is a separate topic (lab Stage 2 findings, investor flow).

## Open items for later cycles
- Guide rewrite with the configuration table and pre-flight checklist (Stage 8).
- An executable local walkthrough (Stage 9 simulation) that the guide links to.
