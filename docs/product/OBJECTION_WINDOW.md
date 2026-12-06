# Supporter objection window: design brief (D25, I25-3)

**Status:** design brief in words, cycle 116, 2026-12-06. Nothing here is built. The deployed contract (0.1.68), template v0.2 and the P-S1 variant are unchanged.
**Source:** the owner selected option C for future template versions on 2026-12-06 (DECISIONS D25; `FUNDS_RULE_OPTIONS.md`): after a milestone closes and before its money is released, supporters get time to object. The owner did not specify the window's length, the objection threshold or what happens on an objection. This brief lays out options for each, with what each protects and what it risks. It makes **no recommendation**: the three choices are the owner's.
**Open question to the owner (D60):** should D25 also be modelled as a new template variant in Solidity, tested only in the sandbox like `templates/v0.2-committed`? The standing instruction is not to change Solidity contract logic, and a new variant would be new logic. Until answered, this stays a document.

## The rule in one paragraph
The creator closes a milestone. Its money does not become withdrawable at once (as in v0.2, D19); a window opens. During the window, the people who paid for that milestone can object. If objections reach the threshold by the end of the window, the release doesn't happen and the outcome below applies. Otherwise the money becomes withdrawable when the window ends.

## 1. Who may object, and with what weight
This choice sits under all three parameters, so it comes first.

| Option | Weight of each objector | Protects | Risks |
|---|---|---|---|
| **W1 · Buyers of this milestone, by what they paid** | Coins each address paid into this milestone (a per-milestone purchase record; the FUNDS_RULE_OPTIONS sketch) | Tokens moved after the sale don't buy votes; only people whose money is at stake decide | The creator's own purchases count unless excluded (selfdeal story: 95.2% bought by the owner's wallet). A second wallet can't be told apart from a real supporter (sockpuppet story, S2) |
| **W2 · As W1, with the owner's own purchases excluded** | As W1, minus the owner's address | Closes the direct selfdeal case | A second wallet still counts. Excluding "the owner" means the owner at objection time; after a handover (T1) that is a supporter |
| **W3 · Current token holders** | Balance at the moment of objecting | Simplest to explain | Tokens move: one batch can object from several addresses in turn unless a snapshot is taken; buyers who sold have no say; F25-type stale ranking problems return |

## 2. Window length
| Option | Protects | Risks |
|---|---|---|
| **L1 · Fixed for every project** (e.g. 7 days, the earlier sketch) | Same rule everywhere; supporters learn it once | Too short for deliveries that take time to check (a physical batch), too long for small steps |
| **L2 · Chosen by the creator at deployment, within a floor and a ceiling** (e.g. 3–30 days) | Fits the kind of work; visible before anyone buys | A creator picks the floor; supporters must read it per project |
| **L3 · Scaled to the milestone's money** (longer for larger amounts) | Larger releases get more scrutiny | Harder to explain and to show; still needs a floor |

Shared consequence for every option: the creator's cash arrives later by the window's length, for every milestone. The release-delay prototype (option B) found that one shared release time is restarted by every close; each milestone needs its own end time.

## 3. Threshold
| Option | Rule | Protects | Risks |
|---|---|---|---|
| **T-a · Majority of the milestone's sold weight** (e.g. more than 50%) | Objections ÷ all sold weight | Hard to block by a small group | Silent buyers count as "no objection"; in practice the release is hard to stop |
| **T-b · Lower share of sold weight** (e.g. one third) | As T-a with a lower bar | Easier for supporters to act | Easier for a coordinated group, or a competitor who bought in, to hold money back (griefing) |
| **T-c · Majority of those who responded, with a minimum turnout** | Objections ÷ (objections + explicit approvals), only if turnout ≥ a quorum | Reflects those who looked | Needs an "approve" action too; quorum is a second number to choose |

## 4. Outcome when the threshold is reached
| Option | What happens | Protects | Risks |
|---|---|---|---|
| **O1 · Refund** | The milestone is marked failed; each buyer withdraws their share of its money (pull pattern) | Supporters get money back | Ends the milestone's work for good; the creator loses the step's funds for a disputed delivery; unsold tokens and the project's later steps need a rule |
| **O2 · Reopen** | The release is cancelled and the milestone goes back to open; the creator can close it again, which starts a new window | Gives the creator a second chance to deliver | Can loop; money stays locked meanwhile; without a limit on re-closes, it's only a delay |
| **O3 · Reopen once, then refund** | O2 on the first objection, O1 on the second | A middle path | Most logic to build and explain |

## 5. Interactions with what exists
- **Handover (T1, F29):** today the new owner after a takeover can close the open milestone and collect its money (shown on the main page since cycle 115, D61). With a window, that close is open to objection like any other. Under W1 and W3 the new owner may also hold much of the objecting weight, because the handover picks the largest holder; whether that is weight in this particular milestone depends on what they bought.
- **Ending the project (F30, F32):** completing or archiving while a milestone is paused locks its coins for good. A window adds a new in-between state, "closed, release pending". Ending the project during a pending window needs an explicit rule (for example: refused until every window has ended), or the same lock can happen to money under objection.
- **Self-dealing and second wallets (S2, S3):** W2 removes the owner's own address; no weighting rule detects a second wallet. A threshold on sold weight can be met or blocked by whoever bought the most, including the creator through another address.
- **Who judges delivery:** the contract can't see the work. Token holders decide, which is the change D25 makes; FUNDS_RULE_OPTIONS lists "unclear delivery judged by token holders" as a new risk.
- **Live contract 0.1.68:** none of this applies; money raised there can't be paid out at all.
- **Cost:** refunds by pull pattern avoid looping over buyers; each objection and each refund is a transaction the supporter pays network fees for.

## 6. What a combined choice looks like (examples, not recommendations)
- **Light:** W2, L1 at 7 days, T-a over 50%, O2 reopen. Rarely triggers; creators keep control of delivery.
- **Protective:** W2, L2 within 7–30 days, T-b at one third, O1 refund. Supporters can recover money; creators risk losing a step to a group.
- **Balanced:** W2, L2, T-c with a quorum, O3 reopen once then refund.

## 7. What would need deciding before any build
1. Weighting (W1–W3). 2. Length (L1–L3, with numbers). 3. Threshold (T-a–T-c, with numbers). 4. Outcome (O1–O3). 5. Whether ending the project is refused during a pending window. 6. Whether to model it as a sandbox-only template variant in Solidity (D60).
