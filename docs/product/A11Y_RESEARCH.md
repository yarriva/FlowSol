# Original accessibility research (I2-8)

Directions beyond experience concepts A–D and the sandbox, each prototyped and tested before being judged.

## R1 · "Why?" on every past action (cycle 38): built
**Problem.** When a contract refuses an action, a non-technical user gets one sentence at best. When it accepts one, they don't see what the contract made sure of, or what actually changed. Trust then depends on taking the interface's word for it.

**Idea.** Every entry in the creator console's activity list and the supporter's history has a "Why? What the contract checked" disclosure. It shows:
1. **The contract's checks for that action, in the order the contract makes them**, including the owner-only and project-active gates. ✓ passed, ✗ the check that refused it, ○ not reached. This is exact, not a guess: a contract stops at its first failing check, so everything before it passed and nothing after it ran.
2. **What changed, from the contract's own event records**: tokens moved, money released or paid out, statuses changed, control handed over. Each is translated into a sentence with people's names.

**Implementation.** `web/app/why.js` holds the ordered checks per function, written from `templates/v0.2-configurable/FlowSol.sol`. `app/test/why.test.mjs` (in CI) fails if any listed reason no longer exists in the source. It's a native `<details>` element, so it works with the keyboard and screen readers without scripting. axe shows 0 violations with every panel open.

**What it revealed immediately.** Mapping the checks exposed **F24**: an owner action after 180 days of inactivity ran the takeover and then *continued*. The returning creator closed their milestone and kept the unsold tokens, while that milestone's money became withdrawable only by the new owner. Fixed in every v0.2 variant (D30). In the explainer, the case now shows as "↪ … That happened here: control went to Sam", followed by "not reached" for the rest.

**Limits.** The order of checks is maintained by hand, and the drift test checks presence, not order. Refusals caught by the interface before reaching the contract (for example, an over-limit purchase blocked by the quote) have no contract trace to explain. Actions replayed from a saved session keep only the successful ones, so refusals are explained only in the session where they happened.

**Next candidate (not built):** R2 plain-sentence actions (type what you want and see the exact call before it runs).

## R3 · A project in a link (cycle 39): built
**Problem.** To show someone a situation ("look what happens when the creator goes silent after two milestones"), they had to recreate it step by step, or copy a block of JSON text through Export and Import. Neither works for a non-technical reader, or for linking from a guide.

**Idea.** **Share link** in the playground bar turns the current project, its settings plus every action, into one URL: `/app/open.html#v1.<page>.<data>`. Opening it shows what the project is (name, token, first milestone, how many actions over how many days, and where it opens), warns if it will replace a project already in that browser, and replays it only after an explicit "Open this project".

**Design choices.**
- **Nothing is uploaded.** The data sits after `#`, which browsers never send to a server. The trade-off: the link itself carries the project's texts, so the share dialog says not to put private information in them.
- **Short.** Compressed (deflate) and URL-safe: a 3-action project is about 625 characters. Every playground scenario is under 4,000 (tested).
- **Untrusted input.** A link can come from anyone, so `web/app/share.js` validates everything before it is saved or replayed: known contract functions only, account numbers 0–9, whole-number amounts, length limits on texts and actions (300), and only the known settings fields are kept. Import uses the same validator. The wizard gained matching length limits, so every project it creates can be shared.
- Opening replays the actions on the same contract code, so the recipient gets the same state (e2e: the same status line, the same sandbox date), and the "Why?" explainer works on every step.

**Tests.** `app/test/share.test.mjs` (in CI): a round trip for every scenario, rejection of malformed, other-version and corrupted links, an unknown function, a bad receiver, a bad amount, a bad account, too many actions, and extra fields dropped. e2e: share from one browser context and open in a fresh one, with the same state, and a corrupted link refused with a plain message. axe: 0 violations on the open page, for valid and invalid links, at both widths.

**Limits.** Links over 12,000 characters are refused (use Export). The link is a copy, not a shared live project: changes after opening aren't synced. Old links stay valid only while the `v1` format and the contract code keep the same behavior. A contract change can replay the same actions differently. That's acceptable for a sandbox, and the version prefix allows migration.

## R2 · Plain-sentence actions (cycle 47): built as a prototype
`/app/say.html` ("Say it" in the sandbox navigation). You type what should happen ("Noa buys for 50 coins", "wait 6 months", "Sam closes the milestone"). The page shows, before anything runs, what will happen in plain words and the exact contract call with its sender (`approveFinishMilestone(milestone: 1) from Sam`), and warns when the sentence is likely to be refused (for example, someone who isn't the owner closing a milestone). Only "Run it" executes. The result is explained, and kept in the history with "Why?".
- **How sentences are read:** `web/app/say.js`, a fixed set of patterns for every sandbox action (buy, give tokens, close, collect, add, open, hand over, still active, complete, and time). No AI and nothing sent anywhere. An unknown sentence gets examples and never an action.
- **Tests:** `app/test/say.test.mjs` (6 tests: exact units, every example, buyer and payment, owner default and warning, time, transfers, milestones, the handover, unknown people and sentences). e2e: a purchase, a refused close (shown before and after running, and after a reload), an unknown sentence without "Run it", time. axe 0 at 1280 and 390, also with a preview open.
- **Limits (why it stays a prototype):** English only; a small grammar ("Noa buys for 50 coins" works, "Noa wants to spend 50" doesn't); no real person has tried it. Its value to test with people: whether seeing the exact call before running builds understanding, or is noise.
