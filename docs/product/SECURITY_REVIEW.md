# Security and quality review

## Static analysis: Slither 0.11.6 (cycle 11, 2026-12-02)
Run: `slither . --compile-force-framework hardhat --filter-paths "node_modules|sources/helpers" --exclude-informational` in `testing/`. It covers the deployed 0.1.68 source and template v0.2. The OpenZeppelin library code embedded in the flattened deployed source is included.

| Detector | Impact | Where | Triage |
|---|---|---|---|
| `incorrect-exp` | High | OpenZeppelin `Math.mulDiv` (deployed, flattened) | False positive. The XOR is intentional in OpenZeppelin's implementation |
| `weak-prng` | High | `uint2str` (deployed and template) | False positive. `% 10` converts digits to text, it isn't randomness. The template now uses `Strings.toString` |
| `incorrect-equality` | Medium | `uint2str` | False positive (`_i == 0` digit loop). Removed in the template |
| `divide-before-multiply` | Medium | `buyCurrentOpenMilestoneTokens` (both) | Intentional. Tokens = payment ÷ price, then cost is rounded **up**, so the contract never undercharges. Rounding is at most 1 wei. This is the source of F21 |
| `divide-before-multiply` | Medium | OpenZeppelin `Math.invMod`, `mulDiv` | Library code, intentional |
| `timestamp` | Low | Inactivity logic (both) | Expected. The 180-day rule is time-based, and miner skew of seconds is irrelevant |
| `cache-array-length` | Optimization | Ranking loops (both) | Gas only. See T2 |

**Result:** no actionable high or medium issue in Flow.Sol's own code.

## Template v0.2 hardening (cycle 11)
- **F15:** `renounceOwnership()` reverts.
- **F14:** `MilestoneClosed(index, tokensSold, tokensUnsold)` is emitted before the counter is filled, so real sales are recorded on-chain (addresses F4 for observers). `MilestoneStatusChanged(index, status)` is emitted too.
- `uint2str` was replaced by OpenZeppelin `Strings.toString`.

## Gas (measured by test, local network)
| Operation | 0.1.68 | v0.2.0 |
|---|---|---|
| First purchase | 198,974 | 228,229 |
| Token transfer to a new holder | 51,580 | 196,986 |

**T2 (cycle 11):** the first version of the ranking hook (F3 fix) made a transfer to a new holder about 3.8× more expensive, because the bubble sort rewrote the 10-entry list.

**T2 optimization (cycle 12):** the first attempt, an incremental sorted insertion, measured 404,140 gas because new entries climbed past empty slots, so it was rejected. Final design: an **unsorted list packed into one storage slot per entry** (`address` + `uint96` balance). A member's balance is updated in place, a newcomer replaces the smallest entry only if larger, and the largest holder is found by a view scan only at takeover time. A randomized test (5 seeds, 14 holders, 25 transfers each) confirms that the takeover still picks the largest current holder.

| Operation | 0.1.68 | v0.2.0 before | v0.2.0 after |
|---|---|---|---|
| First purchase | 198,974 | 228,229 | **159,804** |
| Transfer to a new holder | 51,580 | 196,986 | **107,759** |
| Transfer between listed holders | 34,480 | — | **52,359** |

Accepted cost: a transfer to a new holder costs about 2.1× the 0.1.68 figure, the price of a safeguard that follows transfers (F3). CI budgets are 120k for a new holder and 60k between listed holders.

## CI gates (cycle 12)
- `Contract tests` workflow: the test suite plus a **Slither gate** on template versions (`--fail-medium`, informational, low and optimization excluded). The deployed source is excluded from the gate because it is reviewed, not changed. Local run: 0 results. The intentional rounding in the purchase is annotated with `slither-disable-next-line divide-before-multiply`.
- Coverage (`npm run coverage`) for template v0.2: **87.7% statements, 67.8% branches, 75.8% functions, 89.6% lines**. The deployed file's figure is dominated by the OpenZeppelin code embedded in the flattened source. Provenance and gas tests are skipped under coverage (instrumented bytecode).

## Open
- Cycle 20: coverage of template v0.2 is now 96.9% statements, **82.2% branches**, 100% functions. The remaining branches are in WHOLE_REVIEW G11.
