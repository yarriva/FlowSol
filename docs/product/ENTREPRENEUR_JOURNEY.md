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

## Configuration table (step 2)
Constants at the top of the contract file. Token amounts and prices use 18 decimals: a human value `x` becomes `x * (10 ** 18)`. Use the names as they appear in the code.

| Constant (code name) | Meaning | Live 0.1.68 value | How to choose |
|---|---|---|---|
| `TOKEN_NAME`, `TOKEN_SYMBOL` | Token name and ticker | "FlowSol", "FLW" | Project name and a short ticker |
| `TOKEN_IMAGE_URI` | Token icon URL | yarriva.com coin.svg | A permanent public URL |
| `VERSION_MAJOR/MINOR/PATCH` | Contract version | 0.1.68 | 0.1.0 at the first milestone deliverable, 1.0.0 at completion (original guide) |
| `INITIAL_SUPPLY` | Total and final supply | 360,000 | The whole project. It can never be increased |
| `MIN_TOKEN_PRICE_POL` (the guide says `MIN_TOKEN_PRICE_ETH`) | Price floor for any future milestone, in the network coin | 0.85 | Protects supporters from later dilution |
| `PROJECT_COMMITMENT` | Public commitment text | Transparency until 1.0.0 | What supporters can rely on |
| `FIRST_MILESTONE_TOKENS` | Allocation of milestone 0 | 90,000 (25%) | Share of the supply for the first deliverable |
| `FIRST_MILESTONE_NAME`, `FIRST_MILESTONE_DESC` | Milestone 0 terms | "Contract Launch", … | Scope and deliverable, stated so delivery can be checked |
| `FIRST_MILESTONE_TOKEN_PRICE_POL` | Milestone 0 price per token, in the network coin | 2.72 | See the purchase-size check below |
| `INACTIVITY_THRESHOLD` | Owner inactivity before takeover | 180 days | Keep it |
| `MAX_ETH_PER_TX` | Max coins per purchase | 50 | See the purchase-size check below |
| `MAX_TOKENS_PER_TX`, `MIN_PURCHASE_AMOUNT` | Tokens per purchase, max and min | 10,000 and 0.1 | — |

## Pre-flight checklist (step 4, before any deployment)
1. The local walkthrough (`testing/scripts/walkthrough-v0.2.js`) runs end to end with your constants.
2. **Purchase size (F17):** `MAX_ETH_PER_TX / price` tokens is the largest single purchase. With 50 and 2.72 that's about 18 FLW. Make sure a typical supporter's purchase fits one transaction, and that the milestone can sell out in a realistic number of transactions.
3. The sum of planned milestone allocations is at most `INITIAL_SUPPLY` (v0.2 enforces this, 0.1.68 doesn't, F19).
4. `initialOwner` is the wallet that will manage milestones and withdraw funds. Never call `renounceOwnership` (F15).
5. Plan one active milestone at a time (F18).
6. Tested on a current test network. *This project itself never deploys to any network.*

## Open items for later cycles
- Guide rewrite for non-developers, using the table and checklist above (Stage 8).
- The full lifecycle simulation with investor-side checks (Stage 9) extends `walkthrough-v0.2.js`.
