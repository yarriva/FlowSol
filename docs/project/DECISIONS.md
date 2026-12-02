# Decision log

Statuses: **Taken** (within authority, implemented) · **Pending owner** · **Superseded**

| # | Date | Decision | Status | Rationale |
|---|---|---|---|---|
| D1 | 2026-12-02 | Publish via GitHub Actions (`pages.yml`) from `site/`, not from a branch | Taken | Full control over what is published, no Jekyll processing. Publishes only when something in `site/` changes |
| D2 | 2026-12-02 | `site/state.json` is the source of truth for the run counter. `infra/update_site.py` generates the page and RSS from it | Taken | State lives in Git, so every run reads it from GitHub with no dependency on conversations |
| D3 | 2026-12-02 | Whether to set branch protection on `main` or reduce the App's admin permission | Pending owner | The session has admin permission. On the other hand, the instruction is to work directly on main, and branch protection may block the agent's push. Settings: https://github.com/yarriva/FlowSol/settings/branches · https://github.com/settings/installations |
| D4 | 2026-12-02 | How to grant read access to the lab management documents | Pending owner | Option A: install the App on yarriva_labs too. Hypothesis: the App then gets write permission, and read-only is enforced only at session level. Option B: publish the documents at a public URL, for example on the lab's Pages |
| D5 | 2026-12-02 | Agent entry point: `AGENTS.md`. `CLAUDE.md` points to it. Canonical documents live in `docs/project/` | Taken | The instruction "continuity from documents only". Claude Code loads `CLAUDE.md` automatically |
| D6 | 2026-12-02 | Where to preserve Flow.Sol assets and cycle history currently hosted in the lab repository (14 files under `/yarriva_labs/media/flow-sol/`, the feed `news/feeds/flow-sol.xml`, the cycle history on the lab page): copy into FlowSol, or keep in the lab and grant read access | Pending owner | Derived from the preservation principle in MANDATE. No action until decided |
| D7 | 2026-12-02 | Explicit authorization to start the product phase, with its goal and scope | Pending owner | MANDATE: no product development until an explicit instruction. Canonical documents define no product requirements |
| D8 | 2026-12-02 | Whether recurring runs continue after the infrastructure experiment, and at what frequency | Pending owner | Not defined anywhere |
| D9 | 2026-12-02 | Language policy: Hebrew for direct owner communication. English for all GitHub content and all public output | Taken (owner instruction) | Recorded in MANDATE and AGENTS.md. Documents and the site were converted to English. Git history was not rewritten |
