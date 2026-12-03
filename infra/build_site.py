#!/usr/bin/env python3
"""Build the Flow.Sol product site into site/.

Inputs:
  web/                    hand-written page source (index.html with build markers, assets/)
  content/progress.json   stage progress (mirror of docs/project/ROADMAP.md)
  content/news.json       RSS items, newest first. GUIDs are permanent: never delete or renumber
  docs/project/BLOCKERS.md  "## Requires owner action" bullets are shown on the page

Outputs (site/ is fully regenerated):
  site/index.html, site/assets/*, site/feed.xml, site/state.json

Markers replaced in web/index.html:
  <!--BUILD:STAGES-->  <!--BUILD:OWNER_ACTIONS-->  <!--BUILD:UPDATED-->  <!--BUILD:CYCLE-->  <!--BUILD:WALKTHROUGH-->
  content/walkthrough-v0.2.json  produced by testing/scripts/walkthrough-v0.2.js

Usage: python3 infra/build_site.py
"""
from __future__ import annotations

import datetime as dt
import html
import json
import shutil
import sys
from email.utils import format_datetime
from pathlib import Path
from xml.sax.saxutils import escape

BASE_URL = "https://yarriva.github.io/FlowSol/"
ROOT = Path(__file__).resolve().parent.parent
WEB, CONTENT, SITE = ROOT / "web", ROOT / "content", ROOT / "site"
BLOCKERS = ROOT / "docs" / "project" / "BLOCKERS.md"
OWNER_HEADING = "## Requires owner action"

STATUS_CLASS = {
    "done": "done",
    "done (gaps)": "done",
    "awaiting approval": "review",
    "in progress": "active",
    "not started": "todo",
}


def parse(ts: str) -> dt.datetime:
    return dt.datetime.fromisoformat(ts.replace("Z", "+00:00"))


REPO_URL = "https://github.com/yarriva/FlowSol"
DOCS = {
    "README": "README.md",
    "MANDATE": "docs/project/MANDATE.md",
    "STATE": "docs/project/STATE.md",
    "ROADMAP": "docs/project/ROADMAP.md",
    "DECISIONS": "docs/project/DECISIONS.md",
    "FINDINGS": "docs/project/FINDINGS.md",
    "BLOCKERS": "docs/project/BLOCKERS.md",
    "ARTIFACTS": "docs/project/ARTIFACTS.md",
    "EXCHANGE": "content/exchange.json",
    "COLLABORATION": "docs/org/COLLABORATION.md",
}


def owner_actions() -> list[str]:
    items, inside = [], False
    if BLOCKERS.exists():
        for line in BLOCKERS.read_text(encoding="utf-8").splitlines():
            if line.startswith("## "):
                inside = line.strip() == OWNER_HEADING
                continue
            if inside and line.startswith("- "):
                items.append(line[2:].strip())
    return items


def render_stages(progress: dict) -> str:
    out = []
    for s in progress["stages"]:
        cls = STATUS_CLASS.get(s["status"], "todo")
        open_attr = " open" if s["n"] == progress.get("current_stage") else ""
        outputs = "".join(f"<li>{html.escape(o)}</li>" for o in s["outputs"]) or "<li>None yet.</li>"
        concl = "".join(f"<li>{html.escape(c)}</li>" for c in s["conclusions"])
        concl_html = f"<h4>Conclusions</h4><ul>{concl}</ul>" if concl else ""
        cycles = f'{s["cycles"]} cycle' + ("" if s["cycles"] == 1 else "s")
        out.append(
            f'<details class="stage stage-{cls}" id="stage-{s["n"]}"{open_attr}>'
            f'<summary><span class="stage-n">{s["n"]:02d}</span>'
            f'<span class="stage-name">{html.escape(s["name"])}</span>'
            f'<span class="stage-meta"><span class="pill pill-{cls}">{html.escape(s["status"])}</span>'
            f'<span class="cycles">{cycles}</span></span></summary>'
            f'<div class="stage-body"><h4>Outputs</h4><ul>{outputs}</ul>{concl_html}</div></details>'
        )
    return "\n".join(out)


def render_owner(actions: list[str]) -> str:
    if not actions:
        return "<li>No owner actions pending.</li>"
    return "".join(f"<li>{html.escape(a)}</li>" for a in actions)


def render_walkthrough() -> str:
    p = CONTENT / "walkthrough-v0.2.json"
    if not p.exists():
        return "<li>Walkthrough not generated yet.</li>"
    w = json.loads(p.read_text(encoding="utf-8"))
    scenarios = w.get("scenarios") or [{"title": "Lifecycle", "steps": w.get("steps", [])}]
    out = []
    for sc in scenarios:
        items = "".join(
            f'<li><span class="wt-actor">{html.escape(s["actor"])}</span>'
            f'<span class="wt-action">{html.escape(s["action"])}</span>'
            f'<span class="wt-result">{html.escape(s["result"])}</span></li>'
            for s in sc["steps"]
        )
        out.append(f'<h4 class="wt-title">{html.escape(sc["title"])}</h4><ol class="walkthrough">{items}</ol>')
    return "".join(out)


def render_simulation() -> str:
    p = CONTENT / "simulation-v0.2.json"
    if not p.exists():
        return ""
    s = json.loads(p.read_text(encoding="utf-8"))
    raised = " · ".join(f"{float(x):,.2f}" for x in s["raisedPerMilestone"])
    ok = "held at every step" if s["allInvariantsHeld"] else "FAILED"
    rows = "".join(
        f'<li><span class="wt-actor">Step {i + 1}</span><span class="wt-action">{html.escape(st["label"])}</span>'
        f'<span class="wt-result">In the contract {float(st["balance"]):,.2f} = locked {float(st["locked"]):,.2f} + released {float(st["released"]):,.2f} · '
        f'withdrawn so far {float(st["withdrawn"]):,.2f} · money {"✓" if st["moneyAccounted"] else "✗"} · supply {"✓" if st["supplyConserved"] else "✗"}</span></li>'
        for i, st in enumerate(s["steps"])
    )
    return (
        f'<h4 class="wt-title">Full lifecycle simulation: {s["milestones"]} milestones, {s["supporters"]} supporters, {s["transactions"]} transactions</h4>'
        f'<p class="fine">Raised per milestone (coins): {html.escape(raised)}. Withdrawn by the creator: {float(s["totalWithdrawn"]):,.2f}. '
        f'Final status: {html.escape(s["finalStatus"])}. Money and token-supply checks {ok} ({s["invariantChecks"]} checks).</p>'
        f'<ol class="walkthrough">{rows}</ol>'
    )


def render_rss(news: dict, updated: dt.datetime) -> str:
    items = "\n".join(
        f"""    <item>
      <title>{escape(i["title"])}</title>
      <link>{escape(i.get("link", BASE_URL))}</link>
      <guid isPermaLink="false">{escape(i["guid"])}</guid>
      <pubDate>{format_datetime(parse(i["time"]))}</pubDate>
      <description>{escape(i["description"])}</description>
    </item>"""
        for i in news["items"]
    )
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Flow.Sol · Development updates</title>
    <link>{BASE_URL}</link>
    <description>Progress of Flow.Sol, a milestone-based project funding contract, developed in YARRIVA Experimental Labs.</description>
    <language>en</language>
    <lastBuildDate>{format_datetime(updated)}</lastBuildDate>
    <atom:link href="{BASE_URL}feed.xml" rel="self" type="application/rss+xml"/>
{items}
  </channel>
</rss>
"""


def main() -> int:
    progress = json.loads((CONTENT / "progress.json").read_text(encoding="utf-8"))
    news = json.loads((CONTENT / "news.json").read_text(encoding="utf-8"))

    guids = [i["guid"] for i in news["items"]]
    if len(guids) != len(set(guids)):
        print("duplicate RSS guid in content/news.json", file=sys.stderr)
        return 1

    updated = max(parse(i["time"]) for i in news["items"])
    page = (WEB / "index.html").read_text(encoding="utf-8")
    for marker, value in {
        "<!--BUILD:STAGES-->": render_stages(progress),
        "<!--BUILD:OWNER_ACTIONS-->": render_owner(owner_actions()),
        "<!--BUILD:UPDATED-->": f'<time datetime="{updated.isoformat().replace("+00:00", "Z")}">'
        f'{updated.strftime("%d %b %Y, %H:%M UTC")}</time>',
        "<!--BUILD:CYCLE-->": str(progress["cycle"]),
        "<!--BUILD:WALKTHROUGH-->": render_walkthrough(),
        "<!--BUILD:SIMULATION-->": render_simulation(),
    }.items():
        if marker not in page:
            print(f"missing marker {marker} in web/index.html", file=sys.stderr)
            return 1
        page = page.replace(marker, value)

    if SITE.exists():
        shutil.rmtree(SITE)
    shutil.copytree(WEB, SITE)
    (SITE / "index.html").write_text(page, encoding="utf-8")
    (SITE / "feed.xml").write_text(render_rss(news, updated), encoding="utf-8")
    state = {
        "product": "Flow.Sol",
        "cycle": progress["cycle"],
        "current_stage": progress["current_stage"],
        "updated_at": updated.isoformat().replace("+00:00", "Z"),
        "latest_news_guid": news["items"][0]["guid"],
        "stages": [{k: s[k] for k in ("n", "name", "status", "cycles")} for s in progress["stages"]],
        "urls": {"page": BASE_URL, "feed": BASE_URL + "feed.xml", "lab": "https://yarriva.github.io/yarriva_labs/projects/flow-sol/"},
    }
    # Agent exchange (docs/org/COLLABORATION.md): documents, owner actions and requests for other agents.
    exchange = json.loads((CONTENT / "exchange.json").read_text(encoding="utf-8"))
    state["schema"] = "yarriva.agent-state/0"
    state["repository"] = REPO_URL
    state["docs"] = {name.lower(): f"{REPO_URL}/blob/main/{path}" for name, path in DOCS.items()}
    state["needs_owner"] = owner_actions()
    state["requests"] = exchange.get("requests", [])
    (SITE / "state.json").write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    print(f"built site/: cycle={progress['cycle']} items={len(guids)} updated={state['updated_at']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
