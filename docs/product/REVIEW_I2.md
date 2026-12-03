# Whole review, iteration 2 (I2-10)

Cycle 42, 2026-12-03. Checks iteration 2 against MANDATE §1 (maturity, quality, reliability, simplicity, accessibility), §15 (from explained to usable) and §16 (design cycle). Lists the agent's own errors in this iteration, every open gap with a decision, and the plan for iteration 3. Proposals are not owner decisions.

## 1. How this review was done
- **Real-use walkthrough, run this cycle** (Playwright, Chromium, local copy of `site/`, at 390×844 and 1280×900):
  - creator path: home page → "Start a project" door → wizard (defaults) → create → console → supporters buy (helper) → close → collect;
  - supporter path: home page → "I want to back one" door → open the shared project → buy 50 coins.
  - Both paths completed with no page or console errors at both widths. The screenshots were reviewed one by one (findings W1–W6 below).
- **Existing automated evidence:** contract tests 84/84, app tests 9/9 (CI), local e2e for every scenario, the playground bar, share links and every prepared link on `/` and the guides (cycle 41), axe 0 violations on `/`, the guides and `/app/` at both widths (cycles 40–41).
- **Not done:** no real person used the product. No screen reader was listened to. Only Chromium was tested (no Safari or Firefox, no real phone).

## 2. MANDATE §15, item by item
| §15 item | State | Evidence | Remaining gap |
|---|---|---|---|
| Management interface for the entrepreneur | Done | `/app/console.html`: every owner function of v0.2, with confirmations and plain errors (I2-3) | W1, W2 (guidance and emphasis) |
| Interface for the investor | Done | `/app/support.html`: quote before buying, wallet, where the money is, transfer, the safeguard (I2-4) | W3 (long page on a phone) |
| Wizard for a new project | Done | `/app/`, five steps, plan checks, length limits (I2-2, I2-8) | One milestone at creation; more are added in the console |
| All functionality without programming, Remix or unit arithmetic | Done in the sandbox | Every v0.2 function is a button or field. Amounts are plain numbers | The live contract 0.1.68 still needs Remix and the amount helper (by design: it can't be changed) |
| Full hands-on lifecycle in simulation | Done | Wizard → console → supporter app → close, collect, complete, takeover. Time travel. 7 stories. Export, import, share link | One project per browser |
| Use cases, failures, security, economics | Done (gaps) | `SCENARIOS.md` S1–S7, each a contract test. Findings F22–F24. P-S1 prototyped and tested (D29). F24 fixed in the templates (D30) | P-S1 not adopted (owner, D22/D25-type decision). S1 and S2 stay disclosed |
| Original accessibility research | Done (gaps) | R1 "Why?" on every action, R3 a project in a link, both built and tested | R2 (plain-sentence actions) not built |
| Critical review of own outputs | Done, continuing | Claims audit (I2-7), section 4 below | Errors still reached the live site (section 4) |

## 3. MANDATE §16 (design cycle), checked on the walkthrough
- **Less glaring white, depth, identity:** met on every page in the walkthrough. One apparent band in the middle of full-page screenshots was checked in a real viewport and is a screenshot artifact of `background-attachment: fixed`, not visible to a person.
- **Clear, inviting entry:** two clicks from `/` to a working project (door → "Create in sandbox" after the defaults), one more to open a shared project. Six clicks through the wizard with defaults.
- **For people who don't know blockchain:** "In plain words" lines, no wallet, glossary. Still shown to a newcomer without explanation: "Unassigned tokens", "template 0.2", "Polygon" in the sandbox banner, and fractional token amounts such as 196.6667 (W4).
- **Simple and minimal:** the home page, yes. The sandbox pages less so on a phone (W1, W3).

## 4. The agent's own errors in iteration 2
| Cycle found | Error | How it was caught | Fix |
|---|---|---|---|
| 37 | The page said CI runs "on every change", but template-only changes didn't trigger it | Claims audit | CI paths include `templates/**` |
| 37 | An internal note overstated the S7 gas difference | Claims audit | Corrected, now guarded by `gas-compare.test.js` |
| 38 | A drift test's title claimed it checks ordering, which it didn't | Self-review | Title made honest |
| 39 | A corrupted-link test never corrupted the link (regex) | Test result looked too good | Fixed |
| 41 | **Published defect:** the home page's "I want to back one" door and "Back a sandbox project" opened `open.html` with no project, from cycle 40 until cycle 41. The cycle 40 report to the owner said the link carried a project | Found while adding the guide links | Link written in. e2e now opens every prepared link on `/` and the guides |

**Pattern:** each error was a claim (about a link, a test or a page) that no automated check tied to the thing it described. The cycle 40 e2e covered the sandbox but not the home page's links into it. **Rule adopted from here on:** a link or claim added to a public page in a cycle gets a check in the same cycle (e2e, test or curl), and the report to the owner names that check.

## 5. Walkthrough findings
| # | Finding | Decision |
|---|---|---|
| W1 | On a phone, the sandbox chrome (lab notice, sandbox navigation, sandbox clock and tools) takes 379 px (measured: the console's first line starts at y=379 on a 844 px screen) before the project starts. "New project" wraps onto two lines in the navigation | I3-1 |
| W2 | A new creator sees "Close: work delivered" as the main action on an unsold milestone, and the console has no "what to do next" hint. "Collect 0 coins" was styled as the main action | Collect: **fixed this cycle** (main style only when money is waiting). Next-step hint: I3-1 |
| W3 | The supporter app on a phone is 3,229 px long and the buy field starts at y=1,333 (measured), below the 9-person switch and two risk notes | I3-1 |
| W4 | Unexplained words in the sandbox: "Unassigned tokens", "template 0.2", "Polygon". Fractional tokens (33.3333 BRD) without a note | I3-1 |
| W5 | "+30 days" and "+181 days" appear twice on the console (tool strip and helpers) | I3-1 |
| W6 | The wizard's default first milestone offered 50% of all tokens, so a newcomer's first plan came with a warning | **Fixed this cycle**: default 2,000 of 8,000 (25%), the same as the stories |

## 6. Open gaps and decisions
| # | Gap | Decision |
|---|---|---|
| G-B6 | No browser tests in CI. e2e and axe run only locally | I3-2: try the runner's preinstalled Chrome with the existing Playwright scripts. Revert if it's heavy or flaky |
| G-SR | No screen-reader listening test, no real-person test | Owner check (an agent can't do it). The owner's own trial (§16) is the first real-person test |
| G-1P | One sandbox project per browser | **Resolved in cycle 46:** earlier projects are kept under Projects (up to 12) | I3-3 |
| G-R2 | R2 plain-sentence actions not built | I3-4 |
| G-HIST | Refused attempts are lost from history after a reload | **Resolved in cycle 46:** refused attempts are recorded and replayed | I3-3 |
| G-NEWOWNER | (Found in cycle 43.) After a handover the sandbox has no interface for the new owner: the console acts only as the creator, so buying stays paused. **Resolved in cycle 45:** the console acts as the current owner, so the new owner can restart, close and collect | I3-3 |
| G-PS1 | P-S1 (committed weight for the safeguard) prototyped, not adopted | Owner decision. Stays disclosed (F22) |
| G-D22 | Experience direction (v2 and concepts) | Owner. Concepts kept unchanged |
| G-LIVE | The live 0.1.68 contract can't be used without Remix; its funds can't be released | By design (the deployed contract isn't changed). Disclosed |

## 7. Iteration 3 plan (agent proposal, within MANDATE §15 authority)
Goal: **from usable to comfortable**, so a first-time visitor on a phone gets through a whole lifecycle without help. Owner feedback on the design (§16) takes priority over every stage.
1. **I3-1 Guided first run:** a next-step hint in the console and the supporter app, a slimmer sandbox chrome on phones, no duplicate controls, the remaining words explained (W1–W5). Check: the walkthrough script with fewer pixels before the first action, axe 0.
2. **I3-2 Browser checks in CI (B6):** run e2e and axe in GitHub Actions if the preinstalled browser works.
3. **I3-3 Projects and history:** several sandbox projects per browser, and refused attempts kept in history.
4. **I3-4 R2 research:** plain-sentence actions, as a prototype.
5. **I3-5 Whole review, iteration 3.**
