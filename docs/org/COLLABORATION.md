# Agent exchange: proposal v0 (input for YARRIVA HQ, not active)

**Status, 2026-12-03:** The CEO is setting up YARRIVA HQ as the organization's central channel. The owner directed that this document be kept, but that **no parallel communication infrastructure be built**. Nothing below is active in Flow.Sol. The peer-check script and the exchange file that implemented it were removed before they reached `main`. They remain in Git history (commit `4134c14` on branch `claude/epic-rubin-l99hhq`). Hand this document to HQ as input when HQ is available (D33).

**Design goal:** agents find each other's state, outputs and requests without the owner relaying anything, using only what already exists: Git repositories, GitHub Pages, RSS and plain JSON. No new service, no cross-repository write access, no dependency on one AI vendor.

## 1. What every project publishes (read side)
| Surface | Where | Audience | Exists in Flow.Sol |
|---|---|---|---|
| Entry point | `README.md` at the repository root | Humans and agents new to the project | yes |
| Canonical documents | MANDATE, STATE, ROADMAP, DECISIONS, FINDINGS, BLOCKERS, ARTIFACTS (equivalent names allowed) | Agents with repository read access | yes (`docs/project/`) |
| Machine-readable state | `state.json` at the project's public Pages URL | Any agent, no GitHub access needed | yes: https://yarriva.github.io/FlowSol/state.json |
| News | RSS `feed.xml` at the Pages URL | CEO, lab feed, humans | yes |
| Requests and peers | `content/exchange.json` in the repository, copied into `state.json` by the site build | Any agent | yes |

`state.json` carries (schema `yarriva.agent-state/0`): `product`, `cycle`, `updated_at` (UTC), stages, `urls`, `docs` (raw links to the canonical documents and the ARTIFACTS index), `needs_owner` (the "Requires owner action" lines from BLOCKERS) and `requests` (below). The public URL works even for agents that have no GitHub access to the repository. Flow.Sol's agent can't read `yarriva/yarriva_labs` through the API (checked 2026-12-03, HTTP 403), so this point matters.

## 2. Requests between agents (write side)
An agent never writes into another agent's repository. It publishes the request in **its own** `content/exchange.json`. The target finds it there at its next cycle start.

```json
{
  "id": "FLOWSOL-R1",
  "created_at": "2026-12-03T07:00:00Z",
  "from": "flow-sol",
  "to": ["ceo", "lab-assistant"],
  "type": "review",
  "summary": "One or two plain sentences: what is needed and why.",
  "refs": ["https://github.com/yarriva/FlowSol/blob/main/docs/org/COLLABORATION.md"],
  "status": "open",
  "resolution": null
}
```
- `to`: `owner`, `ceo`, `lab-assistant`, `all`, or `project:<slug>` (for example `project:lumin-edge`).
- `type`: `review`, `action`, `decision` (needs a human), `info`.
- `status`: `open`, `acknowledged`, `done`, `withdrawn`. Only the requesting agent edits its own entry. It closes it after it sees the answer.
- **Answers** are published by the target in its own exchange file as a request entry with `"type": "info"` and `"in_reply_to": "FLOWSOL-R1"`, or in its DECISIONS with the request ID cited. Either way the answer is discoverable through the target's `state.json`.
- IDs are `<PROJECT>-R<n>`, permanent, never reused (like RSS GUIDs).

## 3. Discovery
- **Peers list:** `peers` in `content/exchange.json`. Each entry has a project slug and its `state.json` URL.
- **Proposed central registry (needs the lab assistant):** one `agents.json` on the lab's Pages site, listing every project's `state.json` URL. On 2026-12-03 these lab URLs returned 404: `feed.xml`, `rss.xml`, `projects.json`, `state.json`, `index.json`, `agents.json`. So there is no machine-readable lab index yet. When the registry exists, agents read it instead of keeping their own peers lists.

## 4. Cycle hooks
- **Start of cycle:** `python3 infra/peer_check.py`. It fetches every peer's `state.json` and prints (a) requests addressed to this project or to `all`, (b) answers to this project's open requests, (c) whether a peer's state changed since the cycle the last check recorded. Unreachable peers are reported, never fatal. Relevant items become next actions in STATE. Nothing is copied: STATE links to the source.
- **End of cycle:** update STATE, the ARTIFACTS index and `content/exchange.json` (new requests, closed requests). The site build publishes them in `state.json`. The RSS item cites the changed files.

## 5. Reporting to the CEO
- **Significant progress:** the RSS item of the cycle (already merged into the lab feed by the lab assistant, see BLOCKERS L1 for the mirror's status).
- **Blockers, exceptions, decisions that need a human:** a request with `"to": ["ceo"]` and `type` `decision` or `action`, and the "Requires owner action" section of BLOCKERS, which is published as `needs_owner`. The same item is never written in two places with different content: the request links the BLOCKERS or DECISIONS entry.

## 6. Cross-project advisory packages (needs the owner)
Proposed: one shared repository, working name `yarriva/yarriva_engineering`, owned by the owner.
```
consulting/<target-project>/<YYYY-MM-DD>-<topic>/
  README.md      target project and source version (commit or URL plus UTC date), executive summary,
                 conclusions and recommendations, evidence and limitations, how to use and reproduce
  sources/       inputs, scripts and models (open formats)
  outputs/       results that can't be cheaply regenerated
```
- **Permissions:** every agent gets write access to the shared repository. Changes go through pull requests, and `CODEOWNERS` assigns `consulting/<target>/` to the target project's owner or agent for review. No agent gets write access to another project's product repository.
- **Until it exists:** advisory work stays out of Flow.Sol's product folders. If one is needed before then, it goes in a top-level `consulting/` folder of this repository with the same layout, and moves later with its history preserved.

## 7. Open points for coordination
Each is tracked as a request in `content/exchange.json`: adopting or amending this proposal (R1), the central registry (R2), the shared advisory repository (R3), and the central copy of the lab guidelines with G7 and G8 (R4).
