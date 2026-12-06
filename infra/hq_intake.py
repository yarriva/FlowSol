#!/usr/bin/env python3
"""HQ intake check (ROADMAP I23-1, D58): which dispatch and task IDs in the HQ work brief
are not yet recorded in docs/project/STATE.md, section "HQ dispatches".

Run at cycle start (AGENTS.md step 3):
  python3 infra/hq_intake.py              # fetches the live brief
  python3 infra/hq_intake.py --file X     # reads a saved copy (tests)

Exit codes: 0 every ID is recorded · 2 unrecorded IDs (listed) · 3 the brief couldn't be fetched ·
4 no dispatch or task ID found in the brief (format changed: read it by hand). Only 0 means "nothing new".
"""
from __future__ import annotations

import argparse
import html
import re
import sys
import urllib.request
from pathlib import Path

BRIEF = "https://yarriva.github.io/yarriva_hq/agents/flowsol/"
STATE = Path(__file__).resolve().parent.parent / "docs" / "project" / "STATE.md"
DISPATCH = re.compile(r"\bhq-[a-z0-9]+-\d{8}-[a-z0-9]+\b")
TASK = re.compile(r"Task ID\s+([a-z0-9][a-z0-9-]*[a-z0-9])")


def brief_ids(page: str) -> tuple[list[str], list[str]]:
    text = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)\b.*?</\1>", " ", page, flags=re.S)))
    text = re.sub(r"\s+", " ", text)
    dispatches = sorted(set(DISPATCH.findall(page)) | set(DISPATCH.findall(text)))
    tasks = sorted(set(TASK.findall(text)))
    return dispatches, tasks


def recorded(state_text: str) -> str:
    m = re.search(r"^## HQ dispatches\n(.*?)(?=^## |\Z)", state_text, flags=re.S | re.M)
    return m.group(1) if m else ""


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", help="read the brief from a file instead of fetching it")
    ap.add_argument("--state", default=str(STATE))
    ap.add_argument("--url", default=BRIEF)
    a = ap.parse_args(argv)
    try:
        page = Path(a.file).read_text(encoding="utf-8") if a.file else urllib.request.urlopen(a.url, timeout=30).read().decode("utf-8")
    except Exception as e:  # network, HTTP or file error: never report "nothing new"
        print(f"FETCH FAILED: {a.file or a.url}: {e}", file=sys.stderr)
        return 3
    dispatches, tasks = brief_ids(page)
    if not dispatches and not tasks:
        print("NO IDS FOUND in the brief: its format may have changed; read it by hand", file=sys.stderr)
        return 4
    rec = recorded(Path(a.state).read_text(encoding="utf-8"))
    missing = [("dispatch", d) for d in dispatches if d not in rec] + [("task", t) for t in tasks if t not in rec]
    print(f"brief: {len(dispatches)} dispatch(es) {', '.join(dispatches)}; {len(tasks)} task(s) {', '.join(tasks)}")
    if missing:
        for kind, i in missing:
            print(f"UNRECORDED {kind}: {i}")
        print("Record each in STATE.md \"HQ dispatches\" with accepted or blocked (AGENTS.md step 3).")
        return 2
    print("every ID in the brief is recorded in STATE.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
