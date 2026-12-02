# Agent entry point: Flow.Sol

This is the first file every authorized agent reads at the start of every run.
Do not rely on conversation history. Continuity comes from the files in this repository only.

## Language policy (permanent, applies to every run and every replacement agent)
| Channel | Language |
|---|---|
| Direct communication with the owner (chat replies, session reports) | **Hebrew only** |
| Everything in GitHub: management docs, instructions, documentation, code comments, Issues, PRs, commit messages | **English only** |
| Everything public: website, published outputs, news, RSS | **English only** |

Owner instructions received in Hebrew are recorded in this repository in English.
Do not rewrite Git history to change the language of past commits.

## Mandatory reading order at the start of every run
1. The lab's canonical management documents. Their location is recorded in `docs/project/README.md`. If they are not accessible, record a blocker in `docs/project/BLOCKERS.md` and continue under the project documents.
2. `docs/project/MANDATE.md`: authority, scope, principles, prohibitions.
3. `docs/project/STATE.md`: current state and next step.
4. `docs/project/BLOCKERS.md`: open blockers and owner actions.
5. `docs/project/DECISIONS.md`: decisions taken and decisions pending.
6. `docs/project/FINDINGS.md`: verified and unverified findings.

## At the end of every run
- Update `docs/project/STATE.md` (state, run log, next step).
- Record new blockers in `BLOCKERS.md`. Record decisions taken, or decisions that need the owner, in `DECISIONS.md`.
- Report progress through RSS using `infra/update_site.py`. This also updates the project page.
- Commit and push to `main`, then verify the live publication.

## Standing rules
- Do not wait for contact with the CEO, the lab assistant or another agent to do work that is already within authority.
- A decision that needs owner approval is documented, shown on the website, and work continues on everything that does not depend on it.
- Keep verified facts separate from hypotheses. Do not report anything that was not checked.
