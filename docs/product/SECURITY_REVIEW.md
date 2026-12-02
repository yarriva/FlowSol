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

**T2:** the ranking hook (F3 fix) makes a transfer to a new holder about 3.8× more expensive, mostly because the bubble sort rewrites the 10-entry list. This matters for secondary trading. Next: replace the full re-sort with a single insertion step and cache the array length, then re-measure.

## Open
- T2 optimization.
- Slither in CI.
- Coverage report.
