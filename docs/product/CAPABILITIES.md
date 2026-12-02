# Flow.Sol capability map

**Scope:** the **deployed** contract FlowToken 0.1.68 (`contracts/flow.sol`, Polygon `0x02c1800c06E183Cb16ae47b1F53eA5eC09Efd432`), the functions in its deployed ABI (`.deploys/pinned-contracts/137/…json`), and the guide on the source site.
This map describes what exists in the deployed version. Template v0.2 changes are listed in `templates/README.md` and `docs/product/ENTREPRENEUR_JOURNEY.md` (DECISIONS D14, D19).
**Basis:** 📖 read from the source and ABI (Stage 2, cycle 2). **Cycle 4: findings F1–F6 and F12–F18 confirmed by tests** (`testing/test/deployed-0.1.68.test.js`).

Status vs. the vision: **works** · **partial** (exists but limited or inconsistent) · **missing** (promised by the vision or guide, absent in code)

## 1. Lifecycle overview
```
Deploy ─► Milestone 0 Active ─► Buy (anyone) ─► Close (owner) ─► Add next (owner) ─► Activate (owner) ─► Buy … ─► Project Completed
   │                                                                                                         ▲
   │                                                     no function reaches Completed or Archived (F12) ────┘
   └─ funds raised stay in the contract: no release path (F1)
```

## 2. Contract functions by role
| Function | Role | Lifecycle step | What it does | Status | Notes |
|---|---|---|---|---|---|
| `constructor(initialOwner)` | Deployer | Deploy | Mints 360,000 FLW to the contract, creates Milestone 0 (90,000 FLW at 2.72 POL, Active), sets project Active | works | Constants at the top of the file are the configuration surface |
| `buyCurrentOpenMilestoneTokens()` payable | Anyone | Sell | Buys from the first Active milestone at its price. 0.1–10,000 FLW per tx, ≤ 50 native units per tx. Refunds excess. Updates top-10 list | partial | Not gated by project status: purchases continue while the project is Inactive (F16). Refund uses `transfer()` (F5). Proceeds stay in the contract (F1) |
| `addMilestone(tokens, price, title, desc)` | Owner | Continue | Appends an Inactive milestone with price ≥ 0.85 POL. Emits `MilestoneUpdated` | partial | Requires project Active. No check that the allocation fits the remaining supply (F19, tested) |
| `setMilestoneStatus(i, status)` | Owner | Continue | Sets Active or Inactive (not Completed) | partial | Several milestones can be Active at once. Purchases go to the earliest (lab finding) |
| `updateMilestoneStatus(i, status)` | Owner | Continue | Same as above, without the project-Active requirement | partial | Duplicates `setMilestoneStatus` with weaker checks |
| `approveFinishMilestone(i)` | Owner | Complete | Closes the current active milestone, sends its unsold tokens to the owner, marks it Completed, sets purchased = allocated | partial | No evidence of delivery (lab Stage 1–2). Counter conflates sold and unsold (F4) |
| `updateOwnerLastActivity()` | Owner | Safeguard | Refreshes the activity timestamp, reactivates an Inactive project | works | |
| *(modifier)* `checkOwnerActivity` | — | Safeguard | After 180 days of inactivity: project Inactive, ownership to the top holder | missing in practice | Runs only inside owner-only calls (F2). The top-holder list can be stale (F3) |
| `transferOwnership(addr)` | Owner | Governance | Standard Ownable transfer | works | Does not refresh the activity timestamp (F20, tested) |
| `renounceOwnership()` | Owner | Governance | Leaves the contract without an owner | risk | After renouncing, no milestone can be closed or added, and the safeguard can never run (F15) |
| `getMilestone(i)`, `getMilestoneCount()`, `getActiveMilestone()` | Anyone | Read | Milestone data and the active index | works | |
| `getProjectStatus()` | Anyone | Read | Text for Active / Inactive / Completed / Archived | partial | Completed and Archived are unreachable (F12) |
| `getOwnerStatus()` | Anyone | Read | Activity text based on 90 days | partial | Countdown math uses 90 + 180 days, inconsistent with the 180-day rule, and reverts after 270 days (F13) |
| `getVersion()`, `tokenURI()`, `getProjectCommitment()`, `getFirstMilestone()`, `getInitialSupply()`, `getInactivityThreshold()`, `getLastOwnerActivityTimestamp()` | Anyone | Read | Constant or simple state reads | works | `VersionUpdated` event is declared but never emitted (F14) |
| ERC-20: `transfer`, `approve`, `transferFrom`, `balanceOf`, `allowance`, `totalSupply`, `name`, `symbol`, `decimals` | Holders | Hold / trade | Standard OpenZeppelin ERC-20 | works | Transfers do not update the top-10 list (F3) |
| — (none) | Owner | **Funding release** | Withdraw raised funds | **missing** | Central gap (F1) |
| — (none) | Owner | **Project completion** | Set project Completed / Archived (guide calls `setProjectStatus`) | **missing** | F12 |

### Events
`MilestoneUpdated` (on add only, not on status change or close), `ProjectStatusUpdated`, `OwnershipTransferredToInvestor`, `OwnershipTransferred`, `Transfer`, `Approval`. `VersionUpdated` is never emitted.

## 3. Guide steps (source site, "How to Start") mapped to capabilities
| Guide step | Relies on | Status | Gap |
|---|---|---|---|
| 1. Define your project (milestone planning, complete before sale, announce) | Process, no code | works (as guidance) | Not enforced or recorded on-chain |
| 2. Set up a digital wallet | MetaMask or similar | works | — |
| 3. Edit the `.sol` constants in Remix | Constants: supply, min price, first milestone, commitment, token URI | partial | Requires Remix and wei values (F10). Guide names `MIN_TOKEN_PRICE_ETH`, the code has `MIN_TOKEN_PRICE_POL` |
| 4. Deploy to a test network | Remix and faucets | partial | Recommended networks include deprecated ones (F8) |
| 5. Simulate project cycles (buy, close, add, activate, repeat ≥ 3 milestones, `setProjectStatus` Completed) | Contract functions | partial | `setProjectStatus` does not exist (F12). Funds release can't be simulated (F1) |
| 6. Deploy to the main network | Remix | works | Out of scope for us (no mainnet deployment, MANDATE §7) |

## 4. Investor-facing capabilities (source site)
| Capability | Status | Notes |
|---|---|---|
| Live data panel (status, network, address, version, milestones, commitment, owner activity) | works on yarriva.com | Reads via an embedded RPC key (F9) |
| "Support / Invest" button (direct contract purchase via wallet) | works on yarriva.com | Not reproduced here: this site does not execute transactions |
| Buy on QuickSwap (FLW/USDC pool) | works (external) | Market price, independent of milestone price |

## 5. Dependencies
Wallet (MetaMask) · EVM network (Polygon for the live deployment) · Remix IDE for management · RPC provider for reading live data · QuickSwap for secondary trading · OpenZeppelin (v5.x plus v4.9 ReentrancyGuard, F6).

## 6. Gap summary by journey
- **Entrepreneur:** can't receive raised funds (F1). Can't mark the project complete (F12). Manages in wei through Remix (F10).
- **Investor:** safeguard unreachable (F2) and its ranking stale (F3). Purchases continue on a paused project (F16). "Completed" ≠ sold (F4). No delivery evidence.
- **Everyone:** status texts can be misleading or revert (F13).

---

## 7. Template v0.2.0 (testing only): capability map delta
Cycle 25 (2026-12-02). Source: `templates/v0.2/FlowSol.sol` and its compiled ABI, compared with the deployed ABI. **Nothing was removed.** Every 0.1.68 function and event still exists, so tools built for 0.1.68 keep working.

### Added
| Function or event | Role | Lifecycle step | What it does | Status vs. vision | Test |
|---|---|---|---|---|---|
| `withdrawReleasedFunds()` | Owner | Funding release | Pays the owner the funds released by closed milestones (pull, `nonReentrant`) | **works** (F1 closed) | template tests F1 fix, lifecycle |
| `getMilestoneFunds(i)` | Anyone | Read | Funds raised by milestone `i` | works | F1 fix |
| `getReleasedFunds()` | Anyone | Read | Released, not yet withdrawn | works | F1 fix |
| `getUnallocatedTokens()` | Anyone | Read | Supply not yet assigned to a milestone | works | F19 fix |
| `setProjectStatus(status)` | Owner | Completion | Completed or Archived, after no milestone is active | **works** (F12 closed) | F12 fix |
| `triggerInactivityTakeover()` | **Anyone** | Safeguard | After 180 days of owner inactivity, ownership goes to the largest listed holder (not the owner). Fresh clock | **works** (F2 closed) | F2 fix, T2 randomized |
| `FundsReleased`, `FundsWithdrawn` | Event | Funding | Money movements on close and withdrawal | works | F1 fix |
| `MilestoneClosed(index, sold, unsold)` | Event | Complete | Real sales at closing time | works (F4 visible, F14 closed) | F14 fix |
| `MilestoneStatusChanged` | Event | Continue | Activation and pause | works (F14 closed) | F14 fix |

### Changed behavior (same names)
| Function | 0.1.68 | v0.2.0 |
|---|---|---|
| `buyCurrentOpenMilestoneTokens` | Allowed while paused. Refund via `transfer` | Requires an Active project (F16). Refund via `call` (F5). Credits funds to the milestone (F1) |
| `addMilestone` | No supply check | Rejects allocations over the remaining supply (F19) |
| `setMilestoneStatus` / `updateMilestoneStatus` | Several can be Active | One Active at a time (F18). Closed projects can't reopen (F12) |
| `approveFinishMilestone` | Moves unsold tokens. Counter filled | Same, plus releases the milestone's funds and emits `MilestoneClosed` |
| `renounceOwnership` | Allowed | Reverts (F15) |
| `getOwnerStatus` | Wrong period, reverts after 270 days | Counts to 180 days, never reverts (F13) |
| ERC-20 transfers | Ranking ignores them | Ranking follows them, owner excluded (F3, T2) |

### Still partial or open in v0.2
- Closing a milestone is still the owner's decision, and there's no proof of delivery (G1, D25).
- The 50-coin cap per purchase is unchanged. It's a configuration choice (F17, amount helper).
- After a takeover, the new owner controls the open milestone's funds (T2 in FINDINGS, disclosed).
