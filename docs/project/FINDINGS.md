# Findings

Legend: ✅ verified in practice · ⛔ verified as blocked · 📄 theoretical or documented, not tested · ❓ unknown

## Infrastructure (checked 2026-12-02)
| Topic | Status | Evidence |
|---|---|---|
| Cloud environment | ✅ | Session runs on `anthropic_cloud`, with no dependency on a local computer |
| Read, commit and push to FlowSol | ✅ | Push dry-run passed. Real push of commit `507c587` succeeded |
| Write isolation at session level | ✅ | Push dry-run to `yarriva/connect4` and `idop1/HR` was blocked by the proxy (403) |
| Write isolation at GitHub level | ❓ | `list_repos` reports `can_push` for 12 repositories. Source of that flag unknown |
| Permissions on FlowSol | ✅ | API returns `admin, maintain, push, triage, pull` |
| Outbound network | ✅ partial | In environment `flowsol` only yarriva.com, yarriva.github.io and package registries are open. example.com is blocked |
| Actions API | ✅ | Reading runs and logs, and rerun, work through the proxy |
| Pages API | ⛔ | The proxy blocks the path: "Access to this GitHub API path is not permitted" |
| GitHub Pages publication | ✅ | After the owner enabled Pages: `/`, `feed.xml` (`application/xml`) and `state.json` return 200 and match the repository |
| Automatic publish after push | ✅ | Push of `4655269` triggered run 46837194036 (success). Live site showed run=2 |
| RSS validity | ✅ partial | Well-formed XML and RSS 2.0 structure. Not run through the W3C Feed Validator (not reachable from this network) |
| Scheduled task | ✅ created, 📄 not run yet | `trig_01FtZNcHkwk7bZWtKi8Jf4LW`, minute 48 of every hour, environment `flowsol` |
| Minimum scheduling interval | 📄 | Per the tool documentation: usually one hour |
| Sub-agents | ✅ partial | web-fetch sub-agents ran. They share the session's container and permissions |
| Subscription quotas | ❓ | Session reports `five_hour: allowed`. Plan type and limits not verified |

## Existing lab page (read 2026-12-02)
- `https://yarriva.github.io/yarriva_labs/projects/flow-sol/` links to 14 assets under `/yarriva_labs/media/flow-sol/`. Among them: `FlowToken-0.1.68.sol`, `FlowToken-abi.json`, runtime and reserve snapshots, analysis results (`*-result.json`, `*.py`) and `provenance-README.txt`. The page also links the feed `news/feeds/flow-sol.xml` and the contract on Polygonscan at `0x02c1800c06E183Cb16ae47b1F53eA5eC09Efd432`.
- The page states "Product preview · 1.0.0 in development" and "The 1.0.0 goal: pick the work you want to back and see who can move the funds". It contains stage labels (Stage 1: evidence scope and need. Stage 2: buyer evidence requirements) and a cycle history of 24 entries, the latest "Cycle 30 · 2026-11-27 14:55 UTC".
- **Implication:** This material must be preserved when the page is replaced. It lives in the lab repository and has not been copied to FlowSol (see D6).
