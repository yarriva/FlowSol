# Whole-product review (Stage 10)

Started in cycle 20 (2026-12-02). This review checks the whole product against MANDATE §1 (maturity, quality, reliability, simplicity, accessibility), lists open gaps per stage with a decision for each, and proposes new experience directions (MANDATE §14). Proposals are not decisions.

## 1. Where the product stands
| Area | State | Evidence |
|---|---|---|
| Understanding of the original | Complete | FINDINGS S1, capability map |
| Live contract 0.1.68 | Fully characterized, unchanged | Bytecode provenance, 21 finding and behavior tests |
| Template v0.2 (testing only) | Fixes F1, F2, F3, F5, F6, F12, F13, F14, F15, F16, F18, F19 | Template tests. Coverage: 96.9% statements, **82.2% branches**, 100% functions |
| Reliability | Lifecycle invariants hold on 3 seeds | `test/lifecycle.test.js` |
| Security | No actionable high or medium issue. Slither gate in CI | `SECURITY_REVIEW.md` |
| Product page | Experience v2 live. Concepts A, B and C kept. Direction open (D22) | `/`, `/concepts/` |
| Guides | Creator, supporter and practice deployment | `guide-*.html` |

## 2. Open gaps and their status
| # | Gap | Stage | Status | Why |
|---|---|---|---|---|
| G1 | Funds rule: the owner can withdraw immediately after closing, and closing isn't proof of delivery | 5, 6 | **Disclosed, owner-review item. Options paper: `FUNDS_RULE_OPTIONS.md` (cycle 24), with option B prototyped and tested** | Smallest change that delivers the vision (D19). Alternatives such as a waiting period or supporter objections add complexity and need an owner decision |
| G2 | After a takeover, the new owner controls the open milestone's funds (T1) | 6 | Disclosed | Follows from the original takeover rule |
| G3 | 50-coin purchase cap makes sell-out slow (F17, simulation) | 5, 9 | Documented as a configuration choice | Template constant. The pre-flight checklist covers it |
| G4 | 18-decimal inputs in Remix | 5, 8 | **Resolved (cycle 21)** | `web/tool-amounts.html` (P4) converts plain numbers exactly and checks the purchase cap and price floor. Conversion tested against `ethers.parseEther` |
| G5 | Transfer gas about 2.1× (T2) | 7 | Accepted cost | Price of a safeguard that follows transfers |
| G6 | No live on-chain data (B4) | 3 | Blocked locally | No RPC host in the environment. Adding one needs owner approval |
| G7 | Lab page not mirrored (L1) | — | Lab assistant | Outside this project's authority |
| G8 | Experience direction not chosen (D22) | 3 | Open, non-blocking | Owner |
| G9 | Real-person five-second test | 3, 10 | Owner check | Can't be done by an agent |
| G10 | Network and faucet names in the deployment guide not verified live | 8 | Flagged in the guide | No network access to those sites |
| G11 | Template branch coverage 82.2%. Remaining: Ownable revert paths, an unreachable `else` in the status text, a refund-failure branch | 7 | Acceptable | The remaining branches are library-guarded or unreachable by design |

## 3. Plain-language review of published pages (done in cycle 22)
Check every page for terms a newcomer won't know (wallet, network, token, gas, deploy, milestone, contract), and add a one-line explanation where a term first appears. Wording only, with no restyling (D21).

**Result (cycle 22):** First uses of the 14 terms were located on every page. Inline explanations were added where a term first matters (tokens on the product page, wallet in the supporter guide, deploy in the creator guide). A collapsible "Words used here, in plain language" glossary with 11 terms was added to the product page (Under the hood) and to all three guides. It uses the existing collapsible pattern, and no layout or style of existing sections changed.

## 4. New experience directions (proposals, MANDATE §14)
These go beyond the current alternatives (v2, A, B, C). Each is a proposal for the owner, not a decision.

- **P1 · Side by side with crowdfunding.** *Built in cycle 23 as concept D: `/concepts/d-side-by-side/`.* One timeline, two lanes: a familiar crowdfunding campaign and the same project on Flow.Sol. It shows when money moves, who can see what, and what happens if the creator disappears. People understand new things fastest by comparison with something they know.
- **P2 · Two-phone demo.** One person opens the page as the creator, a friend as the supporter, and each sees the other's actions on their own screen. Learning by playing with someone. *Needs shared state, which the current static site can't hold, so this is an engineering cost.*
- **P3 · A real project, followed live.** When a read-only data source exists (G6), show the live Flow.Sol deployment itself as a story: its milestones, its sales, and where its money is. That's honest, current and specific. *Blocked by G6.*
- **P4 · A plain-number helper.** A small page tool: type "1,000 tokens at 2.50 each" and get the exact values to paste into Remix, with a check against the purchase cap. It removes the hardest step in the creator's journey (G4) without changing any contract. *Smallest of the four. Can be built as a new page without touching the frozen designs.*

## 5. Next steps in Stage 10
1. ~~Build P4~~ Done in cycle 21: `web/tool-amounts.html`, linked from `guide-deploy.html`.
2. ~~Plain-language pass (§3)~~ Done in cycle 22.
3. Stage 10 is closed with G1, G2, G3, G5, G10 and G11 accepted or disclosed, and G6, G7, G8 and G9 assigned to others. The post-Stage-10 loop starts (MANDATE §4).
