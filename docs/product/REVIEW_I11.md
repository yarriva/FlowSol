# Whole review, iteration 11 (I11-3)

Cycle 72, 2026-12-04. Iteration 11 ("the live contract's risks, tried by hand", cycles 70–71, D43). Proposals are not owner decisions.

## 1. Stage results
| Stage | Result | Evidence |
|---|---|---|
| I11-1 Three stories on 0.1.68 | Done | `today-sold` (F3), `today-paused` (F16), `today-oversized` (F19), each replayed on the 0.1.68 bytecode in `app/test/today-claims.test.mjs`; e2e block `i111` |
| I11-2 Link them | Done | Home page "Honest limits" and the supporter guide's "The risks, plainly" link to the stories; `play.html#<story>` marks the story and focuses its button without playing it; e2e block `i112` checks all 7 links |
| Evidence from people | **None yet** | Unchanged |

## 2. The agent's own errors in iteration 11
| Cycle | Error | Caught by |
|---|---|---|
| 70 | The plan's F19 story ("the contract runs out of tokens") was planned without checking how far away running out is: thousands of purchases capped at 50 coins | Trying it on the bytecode; the story became "can never close" |
| 70 | `explain()` told a buyer "You don't hold that many tokens" when the contract was the one short | Checking the new story on the bytecode |
| 70 | An e2e capture cut at 300 characters made a passing check fail | The failing check |
| 71 | The story card carried the story id as its HTML id; on a fresh load the browser's jump to it took focus away from the button | A browser check of the focus |
| 71 | The marking border never showed: the shared stylesheet sets card borders with `!important` | 390 px screenshot, not the test |
| 67–72 | (found in this review) The supporter app's purchase quote on a 0.1.68 project said "The money stays locked for this milestone until the creator closes it". On 0.1.68 the coins never leave the contract. The cycle 67 search for next-version wording looked for "next version", not for this sentence | Walking a purchase on 0.1.68 |
| 70–72 | (found in this review) A story that opens the supporter app as Noa (`today-paused`, cycle 70) left Noa selected for every later story. Playing "The creator goes silent" afterwards opened as Noa, not Sam | Reading `play.html` for the review; confirmed in a browser before and after the fix |
| (pre-existing) | "1 coins each" in the supporter app | 390 px screenshot |

**Pattern, again:** iteration 10's lesson was to search the whole sandbox for an old assumption when a mode is added. Cycle 67 searched for the words "next version"; the purchase quote carried the same assumption without those words. A search for an assumption has to look for what it implies (here, money being released), not only for its name. The identity leak is the same shape: a new field (`as`) was added for one story, and nothing reset it for the others.

## 3. Checked in this review
### 3.1 A purchase when the contract runs out of tokens (the gap left open in cycle 70; tested and fixed)
Running out by purchases is out of reach: at 0.85 coins per token and 50 coins per purchase, emptying 270,000 tokens takes about 4,600 purchases, and the sandbox's ten accounts hold 10,000 coins each. The contract's own rules give a short route: closing a milestone hands its unsold tokens to the creator. On the 0.1.68 bytecode: close the first milestone, add one of 269,990 tokens, open it, close it unsold, add one of 1,000 and open it. The contract then holds 10 tokens and lists 1,000 for sale. A purchase of 20 tokens is refused (`ERC20InsufficientBalance` on the contract's own balance); the buyer keeps the coins. A purchase of 10 goes through, and after that every purchase is refused.

The supporter app showed "0 of 1,000 tokens sold", quoted 20 tokens, and explained the refusal only after Buy was pressed. It now warns before buying: the contract's own token count next to the milestone, a quote that says the purchase would be refused and how much would go through, and, when the contract holds none, a next step that says no purchase can go through. Pinned on the bytecode in `today-claims.test.mjs`; e2e block `i113`.

### 3.2 Who can end up holding the supply (found; assigned to iteration 12)
The route above is a case of something larger. On **both** contracts (0.1.68 and v0.2.0, checked on the bytecode), the creator can take the whole token supply in four actions, with no sales and no waiting: close the first milestone, add a milestone for everything left, open it, close it. The creator then holds 360,000 of 360,000 tokens. SCENARIOS S5 covers one empty milestone ("all its tokens go to the creator"); nothing in the sandbox shows the cumulative effect, and the supporter app doesn't show what share of all tokens the owner holds. Holding the supply alone doesn't keep the creator in control: on v0.2 the owner is excluded from the handover (checked: after 181 silent days, Sam with 10 tokens took control from a creator holding 359,990), and on 0.1.68 the list behind the handover counts purchases only (F3). Moving the tokens to a second wallet does win the v0.2 handover (S2, F22). The open question is economic: what a supporter's tokens are worth next to a creator who can hold or sell almost all of them.

### 3.3 Story links (I11-2)
All 7 links resolve, mark the right story and focus its button (e2e `i112`). The supporter guide links three of the four stories; the hands-on `today` story is linked from the home page only. Accepted: the guide is about risks.

## 4. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-SUPPLY | The creator can collect the whole supply without sales, on both contracts; the supporter app doesn't show the owner's share of all tokens (§3.2) | **Iteration 12** |
| G-PS1 (D29), G-T1 | Shown on the real code; the decisions stay with the owner | Owner |
| G-PERSON, G-SR, G-SAY, G-D22, G-LIVE, A11Y-F | As in REVIEW_I4 §4 | Unchanged |

## 5. Iteration 12 plan (agent proposal, within MANDATE §15 authority)
Goal: **who holds the tokens.** MANDATE §15 asks for "security and economic consequences". A supporter buying into a milestone can't see today how much of the supply the creator already holds or can still take.
1. **I12-1 Show the holdings:** the supporter app shows, for both contracts, how many of all tokens the owner holds, how many sit in the contract unallocated, and how many supporters hold, each figure read from the contract and pinned in a test.
2. **I12-2 A story:** the creator takes the whole supply without a sale, on the next version, and what it does and doesn't change for supporters (control: no, by itself; the share of tokens: yes). Opens in the supporter app.
3. **I12-3 Whole review, iteration 12.**
