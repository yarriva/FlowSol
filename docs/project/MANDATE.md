# Mandate and requirements

These instructions were received from the CEO and remain in force until replaced. Every change to them is recorded in `DECISIONS.md`.

## Current phase
**Infrastructure experiment only.** Do not start product development until an explicit instruction is received and recorded here.

## Scope and permissions
- Work only in `yarriva/FlowSol`, on branch `main`.
- Do not request write access to other repositories, including the lab repository.
- No purchases, and no charges beyond the existing subscription.

## Product principles
- The new output will fully replace the existing Flow.Sol visitor interface in the lab.
- The existing design, structure and presentation do not need to be preserved.
- **Preserve** documents, knowledge, code, original assets, deployment data and Git history.
- Do not delete valuable material just because it is not shown on the new page.
- **Do not change** the source site at yarriva.com or the deployed smart contract.
- Integrating the outputs into the lab website and the central news feed is the lab assistant's responsibility. Our role is to provide permanent URLs.

## Language policy
- Direct communication with the owner: Hebrew only.
- All GitHub content (management docs, instructions, documentation, code comments, Issues, commit messages): English only.
- All website content, public outputs, news and RSS: English only.
- Applies to all future runs and every replacement agent. Git history is not rewritten.

## Communication, management and continuity
- Organizational instructions come from the lab's canonical management documents. Project-specific instructions come from the project documents.
- Decisions, requirements, findings, blockers and work state are documented in the canonical files here.
- Outputs and conclusions are shown on the project page. Progress is reported through RSS.
- Read the current instructions and state at the start of every run, per `AGENTS.md`. Do not rely on conversation history.
- Do not wait for contact with another agent to do work that is already within authority.
- Decisions that need owner approval are shown on the website and documented here.
- Any authorized agent must be able to continue the work from the documents and files alone.

## Infrastructure experiment: requirements
1. Independent GitHub Pages infrastructure in this repository.
2. Status page with run number and last update date and time.
3. Valid RSS feed with a first entry.
4. Automatic publication after commit and push.
5. Verify that the page and RSS are reachable on the network.
6. Three automatic runs one hour apart, in the `flowsol` cloud environment.
7. Each run: read the previous state from GitHub, update the page, increment the counter, add an RSS entry.
8. Verify the live publication after each run.
9. Stop the experiment task after three successful runs.
