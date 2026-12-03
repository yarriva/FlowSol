# Flow.Sol template versions (for testing only)

These are **future template versions** of the Flow.Sol contract. They are compiled and tested on a local network only, and are **never deployed** by this project (MANDATE §7).
The deployed contract is `contracts/flow.sol` (0.1.68, Polygon `0x02c1800c06E183Cb16ae47b1F53eA5eC09Efd432`). It stays byte-for-byte unchanged (DECISIONS D14, D17).

| Version | File | Changes vs. 0.1.68 | Tests |
|---|---|---|---|
| 0.2.0 (in development) | `v0.2/FlowSol.sol` | Entrepreneur: F1 per-milestone funds release and withdrawal · F12 `setProjectStatus` (Completed / Archived) · F19 supply check · F13 status math · F6 guard used. Investor: F2 public takeover trigger · F3 ranking follows transfers, owner excluded · F16 no purchases unless Active · F5 refund via `call` · F18 one active milestone. Quality: F15 renounce disabled · F14 close and status events · `Strings.toString`. Gas: T2 packed, unsorted holder list. F24: an owner action after the inactivity threshold hands control over and stops (all variants) | `testing/test/template-v0.2.test.js` |

Every change is marked `v0.2` in the source, with the finding it fixes.
| proposal (G1-B) | `v0.2-proposal-delay/FlowSol.sol` | v0.2 plus a 7-day release delay before withdrawal. A **proposal prototype**, not part of v0.2. See `docs/product/FUNDS_RULE_OPTIONS.md` | `testing/test/proposal-delay.test.js` |
| 0.2.0, configurable (I2-2) | `v0.2-configurable/FlowSol.sol` | Same logic as v0.2. Project settings (name, symbol, supply, price floor, commitment, first milestone, purchase cap) are constructor parameters with sanity checks, for the in-browser wizard. Sandbox only | `testing/test/template-configurable.test.js`, `app/test/engine.test.mjs` |
| proposal (P-S1) | `v0.2-committed/FlowSol.sol` | The configurable variant, but the takeover ranks holders by committed tokens: min(bought from the contract while the owner was active, balance). Closes S1 and S2 in `docs/product/SCENARIOS.md`. A **proposal prototype** (D29), not adopted | `testing/test/proposal-committed.test.js` |
