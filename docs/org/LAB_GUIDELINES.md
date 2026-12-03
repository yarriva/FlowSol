# Lab guidelines (organization-level, provisional local copy)

**Status:** Provisional. The lab's canonical management documents live in `yarriva/yarriva_labs` and will be made available later.
Until then, this file holds the organization-level rules that the CEO issued to this project.
When the central copy becomes available, it replaces this file, and conflicts are resolved in favor of the central copy unless `docs/project/MANDATE.md` explicitly overrides a rule for Flow.Sol.
Project-specific rules belong in `docs/project/`, not here. G7 and G8 were issued by the owner on 2026-12-03 and go into the central copy when it exists.

## G1. Language
| Channel | Language |
|---|---|
| Direct communication with the owner | Hebrew only |
| Everything in GitHub (management docs, instructions, documentation, code comments, Issues, PRs, commit messages) | English only |
| Website, public outputs, news, RSS | English only |

Owner instructions received in Hebrew are recorded in English. Git history is not rewritten.

## G2. Source of truth and continuity
- The repository is the source of truth. Do not rely on conversation history or on memory from a previous session.
- Any replacement agent must be able to continue from the repository alone.
- Every instruction, including owner directives, is recorded permanently in the repository.
- Do not delete valuable historical knowledge. Mark it superseded instead.

## G3. Communication
- Work does not depend on direct communication with the CEO, the lab assistant or other agents.
- Organizational instructions come from the lab's canonical management documents. Project-specific instructions come from the project documents.
- Decisions, requirements, findings, blockers and work state are documented in the canonical files.
- Outputs and conclusions are shown on the project page. Progress is reported through RSS.
- Do not wait for another agent to do work that is already within authority.
- Decisions that need owner approval are shown on the website and documented in the project documents.

## G4. Honesty of reporting
- Keep verified facts, hypotheses and unknowns separate. Do not report anything that was not checked.
- State what was checked and how. When relying on a source, state what was read and what could not be accessed.

## G5. Work discipline
- Do not invent tasks or features to justify activity.
- A local blocker stops only the action that depends on it.
- While waiting for an approval, continue with reversible work. Do not take irreversible decisions that need approval.
- When no meaningful work is possible, switch to periodic monitoring.

## G6. Resources
- Work within the existing subscription quota only. No purchases, no additional spending.
- If a usage limit is reached, stop the cycle cleanly, record it in STATE, and resume at the next scheduled cycle.

## G7. Shared knowledge and repository management (owner directive, 2026-12-03)
Standing, organization-wide, for every project this agent is responsible for, now and in the future. Received in Hebrew, recorded in English.
1. **GitHub is the binding knowledge source.** Anything of lasting value lives in the right repository, not only in conversations, Claude Artifacts or temporary workspaces. The organization must keep working if an agent or an AI vendor is replaced.
2. **Agents share automatically.** The CEO, the lab assistant and other agents can read, review and reuse this work without the owner passing files around. Keep in the repository: requirements and vision, roadmap and state, decisions with reasons, findings, open problems and blockers, code and sources, engineering models, simulations and interactive tools, test results and evidence, and significant R&D outputs. Publish an update at the end of every significant cycle, with references to the relevant files.
3. **Shared structure.** Every project has a central README entry point that leads to MANDATE, STATE, ROADMAP, DECISIONS, FINDINGS, BLOCKERS and an ARTIFACTS index. Use existing equivalents. Don't create duplicates just to match these names. Keep each document focused, current and easy to follow.
4. **Information lifecycle.** Don't keep a file just because it was created. Remove intermediate files, caches, temporary outputs and needless duplicates. Merge overlapping documents. Update documents in place instead of creating a new version every cycle. Archive superseded plans only when there is a reason to keep them. Keep conclusions, evidence, reasoning and lessons even when the plan they came from is obsolete. Keep significant alternatives that may be useful later. Prefer sources and reproducible outputs over many derived files. Before removing material, make sure its unique knowledge is preserved in the right place. Never rewrite Git history, and never irreversibly delete significant knowledge, evidence or outputs without approval.
5. **Cross-project work.** Research, reviews or plans for a project outside this agent's direct responsibility (for example LuminEdge, KittyKey, PulseSign) go to a dedicated engineering-sharing location. They are never mixed with Flow.Sol product code, and the receiving project's repository is never changed without permission. Each advisory package has: project identification and the source version it was based on, an executive summary, conclusions and recommendations, source files and outputs, an evidence and limitations record, and instructions to use and reproduce it. If no suitable shared repository exists, propose its structure and the permissions it needs (see `COLLABORATION.md` §5).
6. **Independence and compatibility.** Keep permission boundaries between agents. Never expose secrets or access keys. Don't create a dependency on a specific AI vendor. Use open, common formats. Keep the existing publishing and RSS mechanisms. Use UTC dates and times. All code, documents and outputs are in English.
7. **Application.** Adapt existing repositories gradually, without disrupting ongoing development. Coordinate the sharing structure with the CEO and the lab assistant through shared documents in the repositories. The aim is not more bureaucracy. The aim is that about twenty projects and dozens of agents can work together without the owner managing the information flow by hand.

## G8. Agents communicate through repositories, not through the owner (owner directive, 2026-12-03)
1. The owner is not the communication channel between agents.
2. Every agent publishes its state, outputs, requests and decisions in GitHub, in a structure other agents can discover and read automatically.
3. At the start of every cycle, check for relevant updates, outputs or requests from other agents.
4. At the end of every cycle, update the project state and the artifacts index.
5. When a review or an action by another agent is needed, publish a documented request with references to the relevant material.
6. Don't duplicate work or documentation. Don't wait for the owner to relay information between agents.
7. Report to the CEO on significant progress, blockers, exceptions and decisions that need human intervention.
8. The minimal mechanism that implements this with the existing infrastructure is proposed in `docs/org/COLLABORATION.md`, for coordination with the other agents.
