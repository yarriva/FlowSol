# Mandate: Flow.Sol development and autonomous operation

**Issued:** 2026-12-02 by the CEO (received in Hebrew, recorded here in English).
**Effect:** This mandate supersedes earlier instructions that conflict with it. It is the explicit authorization to start product development immediately.
Organization-level rules: `docs/org/LAB_GUIDELINES.md`.

## 1. Project goal
Bring the existing Flow.Sol to maximal maturity, quality, reliability, simplicity and accessibility.
The goal is to complete and polish the existing product, not to invent a new one. Do not add capabilities that are not necessary to realize the original vision.

## 2. Knowledge sources
Learn the project in depth from its original sources:
- Source site: https://yarriva.com/Projects/FlowSol/
- Project repository: https://github.com/yarriva/FlowSol
- Lab project page: https://yarriva.github.io/yarriva_labs/projects/flow-sol/
- The code, contracts, documentation, guides, development history and existing assets.

The source site and the project repository are the primary sources for the vision and the functionality.
The lab's general management documents are in `yarriva/yarriva_labs`. A copy will be provided later. Do not request broader permissions, and do not delay work waiting for them.

## 3. Development stages
1. Study the project, vision, need and sources.
2. Map all existing capabilities and how they relate.
3. Build a complete end-to-end product page.
4. Review the existing functionality.
5. Polish and make the entrepreneur's usage process accessible.
6. Polish and make the investor's usage process accessible.
7. Code quality, reliability and security.
8. Complete the documentation, guides and illustrations.
9. Simulate a full project lifecycle.
10. Polish the whole and close the gaps.

Tasks, outputs and completion criteria per stage are in `ROADMAP.md`, refined by findings.
The development stages do not replace Flow.Sol's original milestones.

## 4. Working method
- Work in continuous autonomous cycles.
- At most five substantial consecutive cycles per stage before moving to the next.
- Prefer building the complete end-to-end whole before going deep into details.
- Temporary gaps are allowed. Return to them later.
- Do not dwell on marginal details, repeated checks or low-value improvements.
- A local blocker stops only the action that depends on it.
- Submit the Stage 1 conclusions for owner approval through the website.
- Waiting for approval does not stop all activity. Continue with reversible work and preparation of the next stages, without irreversible decisions that require approval.
- After the last stage, review the whole and return to stages with remaining gaps.
- Do not invent tasks or features to justify activity.
- When no meaningful work is possible, switch to periodic monitoring.
- The recurring activity does not end automatically when a stage or task completes.

## 5. Product page
Build a professional product page at a high marketing standard that immediately makes clear:
- what Flow.Sol is,
- what problem it solves,
- how it works,
- what its capabilities are,
- how an entrepreneur and an investor use it.

First build the complete product frame, even with gaps, then fill them in gradually.
Include illustrations, diagrams, simulations and guides as needed.
Show the development stages in collapsible sections with the stage number, number of cycles, and current outputs and conclusions.
Do not show a raw work log as part of the product experience.
State clearly that the product is in development within the lab.

## 6. Publishing and reporting
At the end of every meaningful cycle:
- update the project documents,
- update the product page,
- add an RSS item describing the substantive progress,
- commit and push,
- verify the live publication and the integrity of the outputs.

Publishing URLs under this project's responsibility:
- https://yarriva.github.io/FlowSol/
- https://yarriva.github.io/FlowSol/feed.xml

Canonical product URL in the lab: https://yarriva.github.io/yarriva_labs/projects/flow-sol/
The lab assistant is responsible for automatically syncing the outputs to the lab URL and for merging the RSS into the central news feed.
Also check how the outputs are reflected in the lab. If the sync is not working, document the blocker and keep working.

## 7. Authority and limits
- Responsible for Flow.Sol development, content, design and project outputs.
- Work only in `yarriva/FlowSol`, on branch `main`.
- Do not request write access to other repositories.
- Do not change permissions or branch protection.
- Do not change the source site at yarriva.com.
- Do not change the deployed smart contract.
- No real transactions, no mainnet deployments, no spending.
- Preserve all code, knowledge, assets and Git history.
- Fully replacing the previous product interface in the lab is allowed.
- Additional assets from the lab repository will be provided later.

## 8. Canonical documents
All instructions, including this one, are recorded permanently in the repository. Map: `README.md` in this folder.
Organization-level rules are kept separate (`docs/org/`) so they can later be synced from a central source.

## 9. Recurring operation
- A permanent recurring development task replaces the infrastructure experiment task.
- Frequency: once per hour. No fixed end date. No overlapping runs. Within the subscription quota only, with no additional spending.
- The scheduled task contains only this prompt:
  > Read AGENTS.md and the canonical project documents. Execute the next meaningful development cycle according to the current mandate, roadmap and project state. Update the canonical documents, publish the product page and RSS, and verify deployment.
- Every future change to instructions is made in the canonical documents, not by rewriting the scheduled task.
- The continuity and publishing checks of the infrastructure experiment are folded into the first development cycles.

## 10. Language policy
See `docs/org/LAB_GUIDELINES.md` G1.

## 11. Owner directives after the mandate
- **2026-12-02:** Stage 1 conclusions are approved as the basis for development, subject to practical verification of the contract findings in the relevant stages (D10).
- **2026-12-02:** No further approvals are needed for reversible work within this mandate. Prefer real product progress over more infrastructure work. Keep the deployed contract, which must not be changed, strictly separate from future template versions intended for testing (D17). In practice: `contracts/flow.sol` and `contracts/flow_flattened.sol` stay byte-for-byte unchanged. Template versions live in a separate, clearly named location, and are deployed only to local or test networks.
- **2026-12-03:** Two organization-wide standing directives: shared knowledge and repository management, and agents communicating through repositories instead of through the owner. Recorded as `docs/org/LAB_GUIDELINES.md` G7 and G8, with `docs/org/COLLABORATION.md` kept as a proposal for YARRIVA HQ (D32, D33). Cross-project engineering outputs are stored in `yarriva/engineering_exchange` (D34).

## 12. Product accessibility principles (owner directive, 2026-12-02)
The product page is not an engineering document. It must be intuitive, inviting, visual and easy to understand for a person with no blockchain background.
1. **Five-second test:** within five seconds a visitor understands what the product gives them.
2. **Show, don't tell:** prefer interactive illustrations over text.
3. **Try it:** the visitor can experience a simulated funding process.
4. **Two perspectives:** present the product from the entrepreneur's and the supporter's point of view.
5. **Progressive disclosure:** detailed technical information lives in collapsible sections. Material limitations and risks stay clearly disclosed in plain language, never hidden.
6. **Product experience, not documentation reading.**
These principles apply to every stage that touches the page or user-facing material (Stages 3, 5, 6, 8, 9, 10). Cycles continue. Nothing restarts.

## 13. Experience concepts (owner directive, 2026-12-02)
- **Stop polishing the current design.** The current page (experience v2) is preserved unchanged as the baseline.
- Create **three substantially different alternatives** for the product experience. They must differ in the **interaction concept**, not only in colors and styling.
- **One of them puts the visitor in the shoes of a creator or a supporter**, so they understand Flow.Sol by experiencing it rather than reading explanations.
- Aim for a product with a **distinctive visual identity**, not a technology documentation site.
- Present the alternatives for the owner's choice. Engineering development continues in parallel.

## 14. Operating cadence and experience direction (owner directive, 2026-12-02)
- Continue autonomous Flow.Sol cycles **once per hour**. **The fast chain is stopped.** Its mechanism (AGENTS.md "Fast chain", `infra/cycle_lock.py`, D18) is kept for future use and is reactivated only by an owner instruction.
- The owner has **not yet chosen** an experience direction. **Keep all alternatives** (experience v2 at `/`, concepts A, B and C at `/concepts/`). Do **not** wait for the choice to continue development.
- When the roadmap reaches the **whole-product review** (Stage 10, or the post-Stage-10 review), new accessibility and experience directions may be proposed, including ones different from the current alternatives.

## 15. Iteration 2: from explained to usable (owner directive, 2026-12-02)
Completing the ten stages completed **iteration 1**, not the project.
- **Goal of iteration 2:** turn Flow.Sol from a product that is explained and demonstrated into an accessible product that people can **fully use in a simulation environment**.
- Specifically:
  - an intuitive **management interface for the entrepreneur**;
  - an intuitive **interface for the investor**;
  - a **wizard for setting up a new project**;
  - **all existing functionality accessible without programming, Remix or manual unit arithmetic**;
  - **full hands-on experience of the project lifecycle** in a simulation environment;
  - examination of **varied use cases, failure scenarios, security and economic consequences**;
  - continued research into **original ways to make the product accessible**, not limited to the existing design alternatives, which are kept;
  - **critical review of the agent's own outputs**.
- **Authority:** the agent may identify gaps, define new tasks and update the roadmap on its own, within the original vision.
- **Open owner decisions are not a reason to stop.** Reversible alternatives may be developed and tested in parallel without making them final decisions.
- **Do not switch to monitoring only** while a substantive product improvement is possible.
- **Limits are unchanged:** don't change the deployed contract, no real transactions, no deployment to any public network, stay within the subscription quota.
- Continue hourly cycles, publishing meaningful outputs on the site and in RSS, without waiting for further instructions.

## 16. Design cycle: accessibility, UX and design language (owner directive, 2026-12-03)
The owner wants to start trying the Flow.Sol environment personally. One cycle is dedicated to a significant improvement of accessibility, UX and the design language of the project page and the sandbox.
- Reduce glaring white; a pleasant environment with depth and character; a unique, modern, elegant, professional identity.
- A clear, inviting entry to the sandbox. Accessible to people who don't know blockchain, smart contracts or wallets.
- Prefer interactive illustrations over long technical explanations. Better visual hierarchy, typography, navigation and transitions. Simple and minimal, not a busy dashboard.
- Full design freedom. **Do not change Solidity contract logic** in this cycle, and no new functionality is needed. Keep all existing capabilities and test them after the change.
- Publish so the owner can try it and give feedback.
- **Effect on the design freeze (§14, D21):** lifted for `/`, the guides and `/app/`. The concepts at `/concepts/` are kept unchanged as alternatives.

---

## History: superseded instructions (kept for the record)
- **2026-12-02, infrastructure experiment phase** (superseded by this mandate): "Infrastructure experiment only, no product development." Requirements: independent Pages infrastructure, status page with run number and update time, valid RSS with a first entry, automatic publish after push, network verification, three hourly automatic runs in the `flowsol` environment with state read from GitHub, live verification after each run, stop after three successful runs. Outcome: requirements 1–5 were verified. Requirements 6–9 were superseded before the first scheduled run. Continuity and publishing checks moved into the first development cycles.
- **2026-12-02, earlier scope rules** (still in force, restated in section 7): work in `yarriva/FlowSol` on `main` only. Preserve documents, knowledge, code, original assets, deployment data and Git history. Do not change yarriva.com or the deployed contract. No purchases.
