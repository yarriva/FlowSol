#!/usr/bin/env python3
"""Start-of-cycle peer check (docs/org/COLLABORATION.md section 4).

Reads the peers in content/exchange.json, fetches each peer's public state.json,
and prints requests addressed to this project (or to "all") and answers to this
project's open requests. Read-only. Unreachable peers are reported, never fatal.
Exit code is always 0 so a missing peer never blocks a cycle.
"""
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXCHANGE = ROOT / "content" / "exchange.json"


def fetch(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "agent-exchange-peer-check/0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> int:
    ex = json.loads(EXCHANGE.read_text(encoding="utf-8"))
    me = ex["project"]
    mine_open = {r["id"] for r in ex.get("requests", []) if r.get("status") in ("open", "acknowledged")}
    peers = ex.get("peers", [])
    if not peers:
        print("peer check: no peers listed in content/exchange.json")
        return 0
    for peer in peers:
        name, url = peer.get("project", "?"), peer.get("state_url", "")
        try:
            state = fetch(url)
        except Exception as exc:  # network, HTTP or JSON errors are all reported the same way
            print(f"[{name}] unreachable: {url} ({exc.__class__.__name__}: {exc})")
            continue
        print(f"[{name}] updated_at={state.get('updated_at')} cycle={state.get('cycle')}")
        for r in state.get("requests", []):
            to = r.get("to", [])
            if r.get("status") not in ("open", "acknowledged"):
                continue
            if r.get("in_reply_to") in mine_open:
                print(f"  ANSWER {r.get('id')} to {r['in_reply_to']}: {r.get('summary')}")
            elif me in to or f"project:{me}" in to or "all" in to:
                print(f"  REQUEST {r.get('id')} ({r.get('type')}): {r.get('summary')} refs={r.get('refs')}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
