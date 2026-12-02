#!/usr/bin/env python3
"""Flow.Sol infrastructure experiment: regenerate the public status page and RSS feed.

Source of truth: site/state.json (committed to Git, so every run reads the previous state).
Outputs:        site/index.html, site/feed.xml

Usage:
  python3 infra/update_site.py --init --note "..."   # write run 0 (only if state.json is missing)
  python3 infra/update_site.py --note "..."          # increment the run counter and add an entry
  python3 infra/update_site.py --render-only         # rebuild HTML/RSS from state.json, no change to state
"""
from __future__ import annotations

import argparse
import datetime as dt
import html
import json
import sys
from email.utils import format_datetime
from pathlib import Path
from xml.sax.saxutils import escape

try:
    from zoneinfo import ZoneInfo

    LOCAL_TZ = ZoneInfo("Asia/Jerusalem")
except Exception:  # tz database missing: fall back to UTC
    LOCAL_TZ = dt.timezone.utc

BASE_URL = "https://yarriva.github.io/FlowSol/"
ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
STATE = SITE / "state.json"
BLOCKERS = ROOT / "docs" / "project" / "BLOCKERS.md"
REPO_BLOB = "https://github.com/yarriva/FlowSol/blob/main/"
OWNER_HEADING = "## Requires owner action"


def owner_actions() -> list[str]:
    """Bullet lines under OWNER_HEADING in docs/project/BLOCKERS.md (first line of each bullet)."""
    if not BLOCKERS.exists():
        return []
    items, inside = [], False
    for line in BLOCKERS.read_text(encoding="utf-8").splitlines():
        if line.startswith("## "):
            inside = line.strip() == OWNER_HEADING
            continue
        if inside and line.startswith("- "):
            items.append(line[2:].strip())
    return items


def now_utc() -> dt.datetime:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0)


def parse(ts: str) -> dt.datetime:
    return dt.datetime.fromisoformat(ts.replace("Z", "+00:00"))


def iso(t: dt.datetime) -> str:
    return t.astimezone(dt.timezone.utc).isoformat().replace("+00:00", "Z")


def local_str(t: dt.datetime) -> str:
    return t.astimezone(LOCAL_TZ).strftime("%Y-%m-%d %H:%M:%S %Z")


def load_state() -> dict:
    return json.loads(STATE.read_text(encoding="utf-8"))


def save_state(state: dict) -> None:
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def add_entry(state: dict, note: str, source: str) -> dict:
    t = now_utc()
    run = state["run"] + 1 if state.get("entries") else 0
    state["run"] = run
    state["updated_at"] = iso(t)
    state.setdefault("entries", []).insert(
        0,
        {
            "run": run,
            "time": iso(t),
            "title": f"Flow.Sol infrastructure run #{run}",
            "note": note,
            "source": source,
        },
    )
    return state


def render_html(state: dict) -> str:
    updated = parse(state["updated_at"])
    rows = "\n".join(
        f'      <li id="run-{e["run"]}"><strong>Run #{e["run"]}</strong> · '
        f'<time datetime="{e["time"]}">{html.escape(local_str(parse(e["time"])))}</time> · '
        f'{html.escape(e["source"])}<br>{html.escape(e["note"])}</li>'
        for e in state["entries"]
    )
    actions = owner_actions()
    owner = (
        "\n".join(f"      <li>{html.escape(a)}</li>" for a in actions)
        if actions
        else "      <li>No owner actions pending.</li>"
    )
    docs = " · ".join(
        f'<a href="{REPO_BLOB}{path}">{name}</a>'
        for name, path in [
            ("AGENTS", "AGENTS.md"),
            ("Mandate", "docs/project/MANDATE.md"),
            ("State", "docs/project/STATE.md"),
            ("Blockers", "docs/project/BLOCKERS.md"),
            ("Decisions", "docs/project/DECISIONS.md"),
            ("Findings", "docs/project/FINDINGS.md"),
        ]
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Flow.Sol · Infrastructure status</title>
  <link rel="alternate" type="application/rss+xml" title="Flow.Sol · Infrastructure updates" href="{BASE_URL}feed.xml">
  <link rel="alternate" type="application/json" href="{BASE_URL}state.json">
  <style>
    body {{ font: 16px/1.6 system-ui, sans-serif; max-width: 46rem; margin: 2rem auto; padding: 0 1rem; color: #1b1b1b; }}
    .meta {{ display: grid; grid-template-columns: max-content 1fr; gap: .25rem 1rem; }}
    .meta dt {{ font-weight: 600; }} .meta dd {{ margin: 0; font-variant-numeric: tabular-nums; }}
    ol {{ padding-inline-start: 1.2rem; }} li {{ margin-bottom: .6rem; }}
    small {{ color: #666; }}
  </style>
</head>
<body>
  <h1>Flow.Sol · Infrastructure status</h1>
  <p>Infrastructure experiment for automated publishing. This is not the product interface.</p>
  <dl class="meta">
    <dt>Run number</dt><dd id="run-number">{state["run"]}</dd>
    <dt>Last updated</dt><dd><time id="updated-at" datetime="{state["updated_at"]}">{html.escape(local_str(updated))}</time></dd>
    <dt>RSS</dt><dd><a href="{BASE_URL}feed.xml">{BASE_URL}feed.xml</a></dd>
    <dt>State (JSON)</dt><dd><a href="{BASE_URL}state.json">{BASE_URL}state.json</a></dd>
    <dt>Repository</dt><dd><a href="https://github.com/yarriva/FlowSol">github.com/yarriva/FlowSol</a></dd>
  </dl>
  <h2>Requires owner action</h2>
  <ul id="owner-actions">
{owner}
  </ul>
  <h2>Canonical project documents</h2>
  <p id="project-docs">{docs}</p>
  <h2>Run history</h2>
  <ol reversed>
{rows}
  </ol>
  <p><small>Generated by infra/update_site.py</small></p>
</body>
</html>
"""


def render_rss(state: dict) -> str:
    items = "\n".join(
        f"""    <item>
      <title>{escape(e["title"])}</title>
      <link>{BASE_URL}#run-{e["run"]}</link>
      <guid isPermaLink="false">flowsol-infra-run-{e["run"]}</guid>
      <pubDate>{format_datetime(parse(e["time"]))}</pubDate>
      <description>{escape(e["note"])}</description>
    </item>"""
        for e in state["entries"]
    )
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Flow.Sol · Infrastructure updates</title>
    <link>{BASE_URL}</link>
    <description>Update feed of the Flow.Sol infrastructure experiment</description>
    <language>en</language>
    <lastBuildDate>{format_datetime(parse(state["updated_at"]))}</lastBuildDate>
    <atom:link href="{BASE_URL}feed.xml" rel="self" type="application/rss+xml"/>
{items}
  </channel>
</rss>
"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--init", action="store_true")
    ap.add_argument("--render-only", action="store_true")
    ap.add_argument("--note", default="")
    ap.add_argument("--source", default="manual")
    a = ap.parse_args()

    if a.init:
        if STATE.exists():
            print("state.json already exists; refusing to re-init", file=sys.stderr)
            return 1
        SITE.mkdir(parents=True, exist_ok=True)
        state = add_entry({"run": 0, "entries": []}, a.note or "Infrastructure created.", a.source)
    else:
        state = load_state()
        if not a.render_only:
            if not a.note:
                print("--note is required", file=sys.stderr)
                return 1
            state = add_entry(state, a.note, a.source)

    save_state(state)
    (SITE / "index.html").write_text(render_html(state), encoding="utf-8")
    (SITE / "feed.xml").write_text(render_rss(state), encoding="utf-8")
    print(f"run={state['run']} updated_at={state['updated_at']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
