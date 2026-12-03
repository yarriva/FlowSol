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

**Next candidates (not built):** R2 plain-sentence actions (type what you want and see the exact call before it runs). R3 a shareable link that opens a ready project.
