# Findings

Legend: ✅ verified in practice · 📖 verified by reading the source · ⛔ verified as blocked · 📄 documented, not tested · ❓ unknown · 🔬 hypothesis

---

## Stage 1: Study of the project, vision, need and sources (cycle 1, 2026-12-02)

### S1.1 Sources read
| Source | What was read | Not accessible |
|---|---|---|
| https://yarriva.com/Projects/FlowSol/ | Full page text: "About", "How It Works", "System Principles", "Who Is It For", "How to Start" steps 1–6, purchase options. Linked `js/projectPage.js` (head) | Live Data values (rendered client-side from RPC); images not inspected |
| Repository `yarriva/FlowSol` | `README.txt`, `contracts/flow.sol` (full), `contracts/flow_flattened.sol` (FlowToken part is identical to `flow.sol`), `.deploys/pinned-contracts/137/…json`, `contracts/scenario.json` (head), file tree, Git log | — |
| Lab page https://yarriva.github.io/yarriva_labs/projects/flow-sol/ | Full text: product preview, fictional funding example, read-only contract audit, stage findings, 24 cycle-history entries (latest Cycle 30, 2026-11-27) | Linked media files not downloaded |
| Lab management documents (`yarriva/yarriva_labs`) | — | Not accessible. A copy will be provided (MANDATE §2) |
| Polygon chain (live state) | — | No RPC or explorer host is allowed in the environment. Live on-chain values are taken from dated lab observations only |

### S1.2 Vision (from the source site, in its own words)
- "Flow.Sol is a smart contract for managing projects on a blockchain network … a decentralized, transparent and flexible framework for managing the life cycle of a project – from funding, through meeting goals to distributing incentives."
- "A standalone software file, independent of a managed platform."
- Tagline: "Empowering Projects with Natural Flow". Concept: "Token per Project".
- Principles: full transparency, milestone-based management, economic incentives ("unsold tokens are transferred to the entrepreneur only after successfully completing a milestone"), complete entrepreneur control (single owner), decentralized independence (no intermediaries or hidden fees), open source until project completion, versatility, direct connection between supporters and entrepreneurs.
- Audiences: entrepreneurs, investors (supporters), communities.
- The lab page framed it as: "Fund the next milestone. See where the money goes." 1.0.0 goal: "pick the work you want to back and see who can move the funds."

### S1.3 Need (problem it addresses, from the sources)
Project funding usually depends on platforms and intermediaries, and supporters can't easily see progress or what they are funding. Flow.Sol proposes funding in stages, where each milestone has its own allocation and price, everything is public on-chain, and trust is built milestone by milestone.

### S1.4 How it works (📖 `contracts/flow.sol`, version 0.1.68)
| Element | Behavior |
|---|---|
| Token | ERC-20 "FlowSol" (FLW). Fixed supply of 360,000, minted to the contract itself at deployment. No further minting |
| First milestone | Created in the constructor: "Contract Launch", 90,000 FLW at 2.72 POL per token, Active |
| Buy | `buyCurrentOpenMilestoneTokens()` (anyone, payable): buys from the first Active milestone at its price. Limits: max 50 native units per tx, max 10,000 FLW per tx, min 0.1 FLW. Excess payment is refunded |
| Add milestone | `addMilestone(tokens, price, title, description)` (owner): price ≥ 0.85 POL. New milestones start Inactive |
| Activate / deactivate | `setMilestoneStatus` / `updateMilestoneStatus` (owner): Active or Inactive. Completed is not settable manually |
| Close milestone | `approveFinishMilestone(index)` (owner, only the current active one): transfers unsold tokens to the caller (owner) and marks the milestone Completed |
| Owner activity | `updateOwnerLastActivity()` (owner). Inactivity threshold is 180 days. `getOwnerStatus()` uses 90 days for its label |
| Top investors | Top-10 list by FLW balance, updated on purchase |
| Read functions | `getVersion`, `getMilestone`, `getMilestoneCount`, `getActiveMilestone`, `getProjectStatus`, `getProjectCommitment`, `getFirstMilestone`, `getInitialSupply`, `tokenURI`, `getLastOwnerActivityTimestamp`, `getInactivityThreshold` |
| Project commitment (on-chain text) | Transparency and open source until 1.0.0. Investor anonymity apart from addresses. Governance increasingly transferred to investors where applicable |

### S1.5 Deployment (📖 repo data and source site, 📄 lab observations)
- Network: Polygon (chain 137). Address `0x02c1800c06E183Cb16ae47b1F53eA5eC09Efd432`. Version 0.1.68. Launched April 2025 (source site). Previous versions: 0.1.62 on Avalanche Fuji, 0.1.64 on BNB Chain (commented addresses in the site's JS).
- Lab observations (dated, not re-verified here): at block 97,492,642 the contract held 269,999 FLW, and the unfinished milestone had 29,999 FLW remaining. At block 97,510,984 the runtime bytecode matched the saved record (0.1.68) and the native balance was 5.984 POL.
- Tradable on QuickSwap (FLW/USDC pool linked from the source site).

### S1.6 Gaps and risks found (📖 unless marked)
| # | Finding | Impact |
|---|---|---|
| F1 | **No function sends purchase proceeds (POL) to the owner.** The only outward native transfer refunds excess payment. Corroborates the lab audit ("source-backed missing funding-release capability"). | The entrepreneur cannot receive the funds raised through the contract. This is the largest gap against the vision. The deployed contract must not be changed (MANDATE §7), so any fix applies to the template and future deployments only |
| F2 | **Inactivity takeover cannot be triggered by investors.** `checkOwnerActivity` runs only after `onlyOwner` in owner-only functions, so only the inactive owner's own call can trigger it. | The 180-day transfer to the top investor described in README and the source site is unreachable in practice |
| F3 | The top-investor list is updated only on purchase, not on ERC-20 transfers or sales. | The ranking can be stale. The takeover target may no longer hold tokens |
| F4 | Closing a milestone sets `tokensPurchased = tokensAllocated`. Lab Stage 1 finding: "a full milestone counter is not a sales total". | On-chain data can't distinguish sold tokens from unsold tokens transferred to the owner |
| F5 | The refund uses `transfer()` (2,300 gas stipend). | Purchases with excess from smart-contract wallets may revert. 🔬 Not tested |
| F6 | `ReentrancyGuard` (OpenZeppelin v4.9 path) is inherited, but `nonReentrant` is never used. The rest of OpenZeppelin is v5.x. | Mixed library versions and an unused guard. Low risk in the current code (state is updated before the refund) |
| F7 | No tests for FlowToken. `tests/` holds Remix default templates (`Ballot_test.sol`, `storage.test.js`). `contracts/1_Storage.sol`, `2_Owner.sol` and `3_Ballot.sol` are Remix defaults. | Reliability is unproven. Needs a test suite (Stage 7) |
| F8 | The source-site guide recommends Goerli and Mumbai test networks. 🔬 From general knowledge, both have been deprecated. | The guide needs updating in the new product documentation (Stage 8). yarriva.com itself must not be changed |
| F9 | The source site's client JS embeds an RPC provider API key. The value is deliberately not copied here. | Exposure on a public site. Owner awareness item. Outside this project's authority to change |
| F10 | Entrepreneur management depends on Remix and manual function calls with values in wei. | Accessibility gap for entrepreneurs (Stage 5) |
| F17 | *(cycle 4, tested)* The 50-coin cap per transaction limits a purchase to about 18.4 FLW at 2.72 per token. | Selling a milestone needs thousands of transactions. The 10,000-token cap never binds at this price |
| F18 | *(cycle 4, tested)* Several milestones can be Active at once. Purchases go to the earliest. | Ambiguous buyer intent |
| F19 | *(cycle 5, tested)* `addMilestone` doesn't check that the allocation fits the remaining supply. | Over-allocated milestones can be published |
| F20 | *(cycle 5, tested)* `transferOwnership` doesn't refresh the activity timestamp. | A new owner may inherit an almost-expired inactivity clock |
| F21 | *(cycle 6, tested)* The whole payment is converted into tokens (`msg.value × 10^18 / price`). The "refund of excess" returns only sub-unit rounding remainder. The source README and site describe excess refunds | Claims of "overpayment refunds" are misleading. Buyers get more tokens instead |
| F11 | Investors buy via MetaMask and the source-site button, or via a DEX. Price and units are in POL with wei-level contract inputs. | Accessibility gap for investors (Stage 6) |
| F12 | *(Stage 2, cycle 2)* **No function sets the project to Completed or Archived.** The source guide's step 5 calls `setProjectStatus`, which does not exist in the source or the deployed ABI. | The project lifecycle can't be closed on-chain. The guide and the code disagree |
| F13 | *(cycle 2)* `getOwnerStatus()` labels inactivity after 90 days and counts down `90 + 180 − elapsed` days, inconsistent with the 180-day rule. After 270 days the subtraction underflows and the call reverts. | Misleading status display, then a broken read |
| F14 | *(cycle 2)* The `VersionUpdated` event is declared but never emitted. `MilestoneUpdated` is emitted only on add, not on status change or close. | Off-chain tracking of milestone closures needs `Transfer` events or state polling |
| F15 | *(cycle 2)* `renounceOwnership()` (inherited from Ownable) is available. After it, no milestone can be added or closed, and the inactivity safeguard can never run. | Irreversible abandonment path with no investor recourse |
| F16 | *(cycle 2)* `buyCurrentOpenMilestoneTokens()` is not gated by project status. Purchases continue while the project is Inactive (paused). | Investors can buy into a paused project |

### S1.7 Stage 1 conclusions (**approved by the owner 2026-12-02** as the basis for development, subject to practical verification of the contract findings in the relevant stages, see DECISIONS D10)
1. Flow.Sol is a single-file, open-source ERC-20 milestone-funding contract template with one live deployment (Polygon, 0.1.68). The product to mature is the template, its guides and its interface, not a new platform.
2. The vision is coherent, but the deployed version does not deliver the central promise that funds reach the entrepreneur per milestone (F1), and the investor-protection mechanism is unreachable (F2). These are the main gaps to address in the template and to disclose clearly on the product page.
3. The deployed contract stays unchanged. Improvements become a new template version, tested on local or test networks only (no mainnet deployment, MANDATE §7).
4. The product page must present limitations honestly (F1–F4) next to the value proposition.
5. Stages 5–6 should focus on removing Remix and wei-level friction for both roles. Stage 7 must start with a real test suite (F7).

---

## Stage 2: Capability map (cycle 2, 2026-12-02)
- Output: `docs/product/CAPABILITIES.md`. All 31 functions and events of the deployed ABI, plus the constructor and modifier, are mapped by role, lifecycle step and status. The 6 guide steps and the investor-facing site features are mapped too.
- Result: 2 capabilities promised by the vision or guide are **missing** (funds release F1, project completion F12). The safeguard is **missing in practice** (F2). 7 are **partial**. The rest **work**.
- New findings F12–F16 (above, 📖 source reading). All contract findings F1–F6 and F12–F16 are to be verified by tests in Stage 4 (owner condition, D10).

## Stage 4: Verification by tests (cycle 4, 2026-12-02)
Test suite: `testing/test/deployed-0.1.68.test.js`, run on a local Hardhat network (solc-js 0.8.29, optimizer 200, `cancun`). **17 of 17 passing.**

| Item | Result |
|---|---|
| **Provenance** | ✅ Compiling the repository's `contracts/flow_flattened.sol` reproduces the live runtime bytecode **byte for byte (11,149 bytes) except the trailing metadata hash**, which depends on file names and paths. Reference: the lab's pinned `eth_getCode` capture (block 97,510,984), copied to `testing/fixtures/`. This closes the lab's open point "no independent source compilation" for the executable code |
| Baseline | ✅ Fixed supply and Milestone 0. Price-exact purchase with refund. Close, add and activate cycle |
| F1 funds stay in the contract | ✅ confirmed: no payout function in the ABI. The balance is unchanged after every owner action |
| F2 takeover not investor-triggerable | ✅ confirmed: investor calls revert `OwnableUnauthorizedAccount`. Only the owner's own call after 181 days hands over ownership |
| F3 stale top-holder list | ✅ confirmed: ownership went to a holder who had transferred all tokens away |
| F4 counter conflation | ✅ confirmed |
| F5 `transfer()` refund | ✅ confirmed: a contract buyer with a non-trivial `receive()` reverts on overpayment, and succeeds with exact payment |
| F6 unused guard | ✅ confirmed (source check) |
| F12 no completion | ✅ confirmed |
| F13 owner-status math | ✅ confirmed: countdown is 270 − elapsed days, and the call reverts with panic 0x11 after 270 days |
| F14 no close event | ✅ confirmed |
| F15 renounce | ✅ confirmed: afterwards nobody can close or add milestones |
| F16 buying while paused | ✅ confirmed |
| **F17 (new)** | ✅ The 50-coin cap per transaction limits one purchase to about 18.4 FLW at Milestone 0's price (2.72), far below the 10,000 FLW token cap. Selling Milestone 0's 90,000 FLW needs at least about 4,900 transactions |
| **F18 (new)** | ✅ Several milestones can be Active at once, and purchases go to the earliest (matches the lab's observation) |

**Cycle 5:** every public function is now covered. **22 of 22 passing.**
| Item | Result |
|---|---|
| **F19 (new)** | ✅ `addMilestone` doesn't check the remaining supply: a 1,000,000 FLW milestone was accepted with only 270,000 FLW unallocated. Later purchases or the close of such a milestone fail when the contract runs out of tokens 🔬 (the failure itself is not tested). **Cycle 70:** the failed close is now tested on the 0.1.68 bytecode (`app/test/today-claims.test.mjs`, story `today-oversized`): a 300,000 FLW milestone accepted with 270,000 in the contract can't be closed (`ERC20InsufficientBalance` on the contract's own balance, because closing hands the unsold tokens to the owner). The owner can pause it and open another. **Cycle 72:** a failed purchase from running out is now tested (`today-claims.test.mjs`): closing milestones unsold moves the tokens to the owner; with 10 tokens left in the contract and a 1,000-token milestone open, a 20-token purchase is refused (`ERC20InsufficientBalance` on the contract) and the buyer keeps the coins. Running out by purchases alone takes about 4,600 capped purchases. The supporter app warns before such a purchase |
| **F20 (new)** | ✅ `transferOwnership` doesn't refresh the activity timestamp, so a new owner can inherit an almost-expired inactivity clock |
| `updateMilestoneStatus` | ✅ Toggles Active and Inactive, refuses Completed, and works while the project is Inactive, unlike `setMilestoneStatus` |
| `updateOwnerLastActivity` | ✅ Refreshes the timestamp and reactivates an Inactive project |
| Constant getters | ✅ Return the configured values |

## Stage 5: Entrepreneur flow (cycle 6, 2026-12-02)
- `docs/product/ENTREPRENEUR_JOURNEY.md`: 9 steps, today vs. target.
- Template **v0.2.0** (`templates/v0.2/FlowSol.sol`, testing only): fixes F1 (per-milestone release and withdrawal), F12 (`setProjectStatus`), F19 (supply check), F13 (countdown) and F6 (guard used). Tests: `testing/test/template-v0.2.test.js`, 9 of 9 passing. Whole suite: **32 of 32 passing**.
- New **F21** (tested on 0.1.68): only rounding dust is ever refunded. The page text was corrected.

## Stage 6: Investor flow (cycle 8, 2026-12-02)
- `docs/product/INVESTOR_JOURNEY.md`: 8 steps, today vs. target, plus the risks that remain.
- Template v0.2.0 extended, test-first: F2 (`triggerInactivityTakeover()` for anyone after 180 days, fresh clock for the new owner), F3 (ranking via the ERC-20 `_update` hook, owner excluded), F16 (purchases need an Active project), F5 (refund via `call`, purchase `nonReentrant`), F18 (one active milestone). 5 new tests. Whole suite **37 of 37 passing**. The walkthrough still runs end to end.

## Stage 6, cycle 10
- Recorded scenario B ("the creator goes silent") on template v0.2: the ranking follows a resale, an early takeover is refused, a takeover after 181 days moves control to the largest current holder, a purchase while paused is refused, and the new owner restarts the project.
- **T1 (template v0.2, design consequence):** after a takeover, the new owner (a supporter) decides when the open milestone is done, and receives its locked funds on closing. Funds already released before the takeover stay with the original owner. This follows from D19 plus the original takeover rule. It's disclosed on the page and in the investor journey, and is an owner-review item. It is not a bug.
  - **Correction (cycle 56):** "stay with the original owner" holds only for money the creator already withdrew. Released money not yet withdrawn at the takeover is withdrawable only by the new owner, because `withdrawReleasedFunds` is `onlyOwner` and pays `owner()`. Checked on the v0.2.0 bytecode (`app/test/sim-claims.test.mjs`). This is the same mechanism F24 describes. The page, the simulator and the creator guide were corrected.

## Stage 7: Code quality, reliability, security (cycle 11, 2026-12-02)
- Slither 0.11.6 on both contracts: **no actionable high or medium issue** in Flow.Sol's own code. All high and medium hits are false positives or intentional (triage in `docs/product/SECURITY_REVIEW.md`).
- Template hardening: F15 (`renounceOwnership` disabled), F14 (`MilestoneClosed` with the real sales figure, `MilestoneStatusChanged`), `uint2str` replaced. Suite: **40 of 40 passing**.
- **T2 (new, measured):** the ranking hook makes a transfer to a new holder cost 196,986 gas vs. 51,580 in 0.1.68 (about 3.8×). To be optimized.

## Stage 7, cycle 12
- **T2 resolved (accepted cost):** packed unsorted ranking. Transfer to a new holder 107,759 gas (was 196,986). Purchase 159,804 (less than 0.1.68). Randomized takeover test passes. A rejected first attempt measured 404,140.
- Slither gate in CI (template, medium+): 0 results. Coverage of template v0.2: 87.7% statements, 67.8% branches. Suite 41 of 41.

## Stage 8, cycle 13
- Guides published on the site (`guide-creators.html`, `guide-supporters.html`). F8 addressed in the guide: it names current test networks (Polygon Amoy, Ethereum Sepolia) and tells readers to confirm them in official docs. 🔬 That Goerli and Mumbai are retired comes from general knowledge and was not verified from this environment (no network access to those projects' sites).
- Limit: real tool screenshots (Remix, MetaMask) can't be produced here (no browser extension or wallet). The guides use illustrations instead.

## Stage 8, cycle 18
- Deployment guide published. The guide's exact sequence (buy 3 coins, close 0, withdraw, add 1,000 tokens at 1, activate) passes as a test on template v0.2. Suite **42 of 42**.
- For practicing the original 0.1.68 in Remix, the guide points to `contracts/flow_flattened.sol`. 🔬 Hypothesis: `flow.sol` imports `security/ReentrancyGuard.sol`, which exists only in OpenZeppelin v4, so a fresh Remix workspace resolving OpenZeppelin v5 would likely fail to compile it. Not tested in Remix.

## Stage 9, cycle 19
- Lifecycle simulation (seed 42): 61 transactions, 22 invariant checks, all held. Raised per milestone: 506.999999999999999986, 288.99999999999999999, 363.0 coins. Withdrawn by the creator: 1158.999999999999999976. The difference from whole-coin payments is rounding dust returned to buyers (F21). Seeds 1, 42 and 2026 pass in CI. Suite **45 of 45**.
- Observation: under the 50-coin cap, 50 random purchases sold only a small share of each milestone's allocation (about 1,159 coins in total against 90,000 + 30,000 + 60,000 FLW offered). This illustrates F17: realistic sell-out needs either many more transactions or a different cap or price configuration.

## Stage 10, cycle 21
- Amount helper: `toUnits("30000")` = `30000000000000000000000` and `toUnits("3.264")` = `3264000000000000000`, identical to the `addMilestone` example in `contracts/flow.sol`'s comment. For that milestone, the helper's cap check reports at most 15.32 tokens per purchase and at least 1,959 purchases to sell out (F17, made visible to creators).

## Iteration 2 · I2-1, cycle 29
- ✅ The real contract bytecode runs in the browser: `/app/` boots an in-memory EVM, deploys template v0.2 and runs deploy, buy, a refused early withdrawal, close, withdraw and the takeover after 181 days, all matching the Hardhat behavior. Boot plus run: 152 ms in headless Chromium.
- Self-critique: the iteration 1 simulator on `/` (`web/assets/sim.js`) is a hand-written JS model of the rules. It isn't wrong where tested, but it can drift from the contract. The iteration 2 apps use the engine instead (D26).
- Simplification to disclose in the apps: gas fees aren't simulated.

## Iteration 2 · I2-6, cycle 34
- **F22 (gap, template v0.2 and the configurable variant):** the inactivity safeguard ranks by current balance, so it can be captured. (a) Anyone can buy the most tokens after the threshold and take control at once (S1). (b) The creator receives unsold tokens on close, can transfer them to a second wallet, and that wallet wins the takeover (S2), which bypasses the owner exclusion. Proposal P-S1 in `docs/product/SCENARIOS.md`.
- **F23 (risk, disclosed):** the owner can buy their own milestone and get the money back on close, at the cost of gas only (S3). Later milestones can be priced down to the floor (S4).
- F22 follow-up (cycle 35): proposal P-S1 closes both paths in tests (`templates/v0.2-committed/`, D29); path (b) only for a second wallet that receives tokens, see F26 (cycle 79). Residual: a purchase just before the threshold. F23 follow-up: the supporter app shows the owner's share of purchases (P-S3) and the price floor (S4).
- Confirmed as expected: closing an empty milestone (S5), rounding dust of at most 1 wei per purchase (S6). Cap economics measured (S7): the live configuration needs 4,896 purchases to sell its first milestone, (corrected in cycle 37: about 160k gas only for the first purchase into a project, then about 135k for a new buyer and 71k for a repeat buyer).

## Iteration 2 · I2-7, cycle 37 (claims audit)
- Comparable gas table (`testing/test/gas-compare.test.js`), same actions on every version. 0.1.68: first buy 198,974 · repeat 99,527 · transfer to a new holder 51,592. 0.2.0 and the configurable variant: 159,804 · 70,620 · 110,184. P-S1: 184,494 · 78,210 · 68,718. The page claims ("buying is cheaper", "a transfer to a new holder costs about twice") hold, and the test now guards them.
- **CI gap found:** the test workflow wasn't triggered by changes under `templates/`, so a template-only change would have skipped the tests and the Slither gate, contrary to the page's "run on every change". Fixed (`templates/**` added).

## Iteration 2 · I2-8, cycle 38
- **F24 (bug, all v0.2 variants, fixed):** `checkOwnerActivity` ran the takeover and then continued the function body. A creator returning after 180+ days who closed the open milestone completed the close, kept its unsold tokens, and its released money became withdrawable only by the new owner. An owner-only action also ran for an address that was no longer the owner. Fix: the modifier returns without running the body when a takeover happens (reverting would undo the handover). Tests: `testing/test/f24-late-owner.test.js` (8, for v0.2, the delay proposal, configurable and committed). 84/84. Found while mapping checks for the "Why?" explainer (A11Y_RESEARCH R1).
- **F25 (gap, all v0.2 variants; cycle 75, tested):** the handover list (`topInvestors`, 10 entries) is updated on every token movement except those of whoever runs the project: `_update` skips `owner()`. (a) Tokens the owner receives while running the project, such as unsold tokens on close, aren't on the list; after losing control, that holder is skipped until their tokens move (silent story: the second handover goes to Noa with 80 tokens, not the creator with 1,720). (b) One movement puts them on the list with their full balance. (c) An owner who sends tokens away keeps their old balance on the list and can win a later handover holding none. Not changed (standing constraint). The ranking-by-purchases variant (P-S1, `v0.2-committed`, D29) doesn't pick the creator in (b) and gives tokens only received no weight, in the tests, but has (c) as well: its list also skips the owner's movements, so an owner who sends away tokens they bought keeps that weight (cycle 78; the cycle 75 note said P-S1 avoids F25, which was wrong). Tests: `app/test/handover-list.test.mjs`. Product wording corrected (home page, supporter guide, supporter app, console).
- **F26 (gap, all v0.2 variants including P-S1; cycle 79, tested):** a second wallet of the creator that *buys* tokens before the deadline carries full handover weight, also under P-S1, which weighs tokens bought. The creator recovers the money: closing the milestone releases it to the owner with the rest. Tested with the live project's settings: Sam buys 10 tokens, Omer (Maya's second wallet) about 18; Maya closes and collects 77.2 coins; Maya's and Omer's coins together end 27.2 up; after 181 days the handover goes to Omer in both versions. Network fees aside (the sandbox charges none). The contract can't tell two wallets of one person apart. Not changed (standing constraint). Tests: `app/test/compare.test.mjs` (story `puppetbuys`). The supporter app's owner-purchase share (P-S3) doesn't see it either.
- **F27 (consequence, v0.2.0 and P-S1; cycle 82, tested):** a last-moment capture (S1) pays. Sam buys for 27.2; after 181 days Avi buys for 50, asks for the handover, restarts the project, closes the open milestone and withdraws (T1): on 0.2.0 Avi ends **+27.2 coins**, Sam's money. P-S1 gives the day-181 purchase no weight (Sam gets control and, by T1, Avi's 50), but a purchase on day 179 still captures control and still ends +27.2. On 0.1.68 the captor gets control and no coins, because the money never leaves the contract. `app/test/capture-gain.test.mjs`. Review: `docs/product/REVIEW_I14.md` §3.2.
- **F28 (supporter options, v0.2.0 and P-S1; cycle 86, tested in the sandbox):** what a supporter can do about the safeguard's gaps. Asking for the handover as soon as 180 days have passed pauses buying, so a later purchase and request are refused (S1 on 0.2.0; P-S1 already gives that supporter control). It doesn't help against anything done before the deadline: a purchase on day 179 or a second wallet (0.2.0). Buying more before the deadline wins control back (day-179 case: Sam ends +50, the late buyer's money), but against a creator's buying second wallet (F26) it wins control after the creator has collected: Sam ends −77.2. Against a former owner's stale weight (F25 c) nothing helps, because buying is refused while the project is paused. **Unknown:** on a real network a purchase can be ordered just ahead of a request; the sandbox runs one transaction at a time. `app/test/safeguard-table.test.mjs`. Review (cycle 88): anyone can ask, even a non-holder, and control still goes to the largest holder; at exactly 180 days the request is refused, one second later accepted (`app/test/ask-claims.test.mjs`).
- **F29 (behaviour, v0.2.0 and P-S1; cycle 91, tested):** after more than 180 days of owner inactivity, closing or adding a milestone doesn't happen: the call succeeds but only hands control to the largest holder and pauses the project (the milestone stays open; nothing is added). On 0.1.68 the same calls do happen *and* hand control over. Collecting released money still works after 180 days, triggers no handover and doesn't reset the inactivity clock, so a supporter can ask right after. `app/test/owner-silence.test.mjs`.
- **F30 (behaviour, v0.2.0 and P-S1; cycle 92, tested):** marking a project completed or archived is refused while a milestone is open, but allowed while one is paused. Coins in a paused milestone are then locked in the contract for good: it can't be reopened (`setMilestoneStatus` "Project is not active", `updateMilestoneStatus` "Project is closed"), closed ("Project is not active"), or collected ("No released funds"); the status can't go back ("Only Completed or Archived can be set"); and the handover is refused ("Project is closed"). These are all the state-changing functions that could move the money; supporters keep their tokens. On 0.1.68 the project can't be marked completed. Found by the action matrix (`docs/product/ACTION_MATRIX.md`); `app/test/project-end.test.mjs`. The creator console now warns before completing or archiving; the supporter app says the coins are locked.
- **F31 (behaviour, all versions; cycle 93, tested):** only `updateOwnerLastActivity` ("I'm still active") restarts the 180-day inactivity count. Adding, closing, pausing or opening a milestone (either function), collecting, marking completed and handing the project over (`transferOwnership`) leave it unchanged, on 0.1.68, v0.2.0 and P-S1. So a new owner inherits the old count: handed over after 181 silent days, they lose control at once (on the next version any supporter can ask; on 0.1.68 their first add or close hands control to the top supporter), unless they confirm first. `app/test/owner-clock.test.mjs`. The console now shows the count and says which action restarts it; the handover confirmation says what the new owner inherits.
- **F32 (behaviour, v0.2.0 and P-S1; cycle 94, tested):** after more than 180 days of owner inactivity, marking the project completed or archived is not replaced by a handover (unlike adding or closing, F29): it happens, the owner keeps control, and the handover is refused from then on ("Project is closed"). A creator who returns after 180 days can therefore end the project before a supporter asks; with a paused milestone this also locks its coins (F30). `app/test/project-end.test.mjs`. The console says so before completing or archiving.

## Infrastructure (checked 2026-12-02)
| Topic | Status | Evidence |
|---|---|---|
| Cloud environment | ✅ | Session runs on `anthropic_cloud`, with no dependency on a local computer |
| Read, commit and push to FlowSol | ✅ | Push dry-run passed. Real pushes succeeded (e.g. `507c587`) |
| Write isolation at session level | ✅ | Push dry-run to `yarriva/connect4` and `idop1/HR` was blocked by the proxy (403) |
| Write isolation at GitHub level | ❓ | `list_repos` reports `can_push` for 12 repositories. Source of that flag unknown |
| Permissions on FlowSol | ✅ | API returns `admin, maintain, push, triage, pull` |
| Outbound network | ✅ partial | In environment `flowsol` only yarriva.com, yarriva.github.io and package registries are open. example.com is blocked |
| Actions API | ✅ | Reading runs and logs, and rerun, work through the proxy |
| Pages API | ⛔ | The proxy blocks the path: "Access to this GitHub API path is not permitted" |
| GitHub Pages publication | ✅ | `/`, `feed.xml` (`application/xml`) and `state.json` return 200 and match the repository |
| Automatic publish after push | ✅ | Push of `4655269` triggered run 46837194036 (success). Live site updated |
| RSS validity | ✅ partial | Well-formed XML and RSS 2.0 structure. Not run through the W3C Feed Validator (not reachable from this network) |
| Minimum scheduling interval | 📄 | Per the tool documentation: usually one hour |
| Sub-agents | ✅ partial | web-fetch sub-agents ran. They share the session's container and permissions |
| Subscription quotas | ❓ | Session reports `five_hour: allowed`, `isUsingOverage: false`. Plan limits not verified |

## Existing lab page assets (read 2026-12-02)
The lab page links 14 assets under `/yarriva_labs/media/flow-sol/` (e.g. `FlowToken-0.1.68.sol`, `FlowToken-abi.json`, runtime and reserve snapshots, analysis results and scripts, `provenance-README.txt`), the feed `news/feeds/flow-sol.xml`, and the contract on Polygonscan. These assets will be provided later (MANDATE §7). Until then the new page links to them at their existing lab URLs, so nothing is lost.
