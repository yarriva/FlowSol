# Investor journey

Sources: source-site purchase options and "Who Is It For", the lab page's buyer-evidence stages, `docs/product/CAPABILITIES.md`, tested findings.
Status per step: **today** (deployed 0.1.68) and **target** (template v0.2 plus guides).

| # | Step | Today (0.1.68) | Friction or risk | Target |
|---|---|---|---|---|
| 1 | Understand the project | Source site, on-chain commitment text, milestone title and description | Terms are free text. Delivery evidence isn't part of the contract (lab Stage 1–2) | Product page explains the model and its limits. Milestone-terms checklist in the entrepreneur guide |
| 2 | Check the active milestone | `getMilestone`, `getActiveMilestone` via the source site's live panel or an explorer | Several can be active, and purchases go to the earliest (F18). "Purchased" includes unsold tokens after closing (F4) | **v0.2:** one active milestone at a time. A guide on reading milestone data (Stage 8) |
| 3 | Prepare a wallet | MetaMask, network coin (POL) | — | Unchanged |
| 4 | Buy | Contract purchase at the milestone price, or a DEX at market price | Max 50 coins per purchase, about 18 FLW at 2.72 (F17). The whole payment becomes tokens (F21). Smart-contract wallets with a non-trivial `receive()` can fail (F5). Buying is possible while the project is paused (F16) | **v0.2:** refund via `call` (F5). No purchases unless the project is Active (F16). F17 is a configuration choice (entrepreneur pre-flight checklist) |
| 5 | Know where the money is | Funds stay in the contract forever (F1) | No release rule | **v0.2:** funds are tracked per milestone (`getMilestoneFunds`), released only when that milestone closes, and withdrawn by the owner (D19) |
| 6 | Hold and follow progress | ERC-20 balance. Events: purchases appear as `Transfer`, closures emit no milestone event (F14) | Hard to track closures | A read-only project view in the guides (Stage 8). Template events are a Stage 7 item |
| 7 | Protection if the owner disappears | Takeover by the top holder after 180 days, but only the owner's own call can trigger it (F2), and the ranking ignores transfers (F3) | Unreachable safeguard | **v0.2:** `triggerInactivityTakeover()` can be called by anyone after 180 days. The ranking follows every transfer, and the owner is never picked. The new owner gets a fresh clock |
| 8 | Project completion | Can't happen on-chain (F12) | — | **v0.2:** `setProjectStatus(Completed)`. Afterwards no milestone can be reopened |

## Risks that remain in v0.2 (disclosed, not solved by code)
- Closing a milestone is still the owner's decision. Nothing on-chain proves delivery. Supporters rely on published evidence and on the owner's track record (lab Stage 2: version-scoped buyer evidence).
- The owner can withdraw a closed milestone's funds immediately.
- `renounceOwnership` remains available (F15). Under review in Stage 7.
- After a takeover, the new owner (the largest holder) decides when the open milestone is done and receives its locked funds (T1). Supporters should know who the largest holders are.
