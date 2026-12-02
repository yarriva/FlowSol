#!/usr/bin/env python3
"""Cycle overlap guard (docs/project/CYCLE_LOCK.json). See AGENTS.md, cycle procedure.

  python3 infra/cycle_lock.py acquire --holder <id>   exit 0: acquired, lock commit pushed
                                                      exit 3: held by another live cycle (do not start)
                                                      exit 4: push rejected (someone else won the race)
  python3 infra/cycle_lock.py release                 marks the lock inactive in the working tree.
                                                      Commit it together with the cycle's work.
  python3 infra/cycle_lock.py status                  prints the lock

The lock is a committed file, so the push to main is the atomic step: of two cycles racing,
only one push succeeds. A lock older than STALE_MINUTES is treated as abandoned.
"""
from __future__ import annotations

import datetime as dt
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOCK = ROOT / "docs" / "project" / "CYCLE_LOCK.json"
STALE_MINUTES = 55
TRAILER = "\n\nCo-Authored-By: Claude <noreply@anthropic.com>"


def now() -> dt.datetime:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0)


def iso(t: dt.datetime) -> str:
    return t.isoformat().replace("+00:00", "Z")


def git(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["git", "-C", str(ROOT), *args], capture_output=True, text=True)


def load() -> dict:
    return json.loads(LOCK.read_text(encoding="utf-8"))


def save(d: dict) -> None:
    LOCK.write_text(json.dumps(d, indent=2) + "\n", encoding="utf-8")


def acquire(holder: str) -> int:
    r = git("pull", "--ff-only", "-q", "origin", "main")
    if r.returncode != 0:
        print("pull failed:", r.stderr.strip(), file=sys.stderr)
        return 4
    d = load()
    if d.get("active"):
        age = now() - dt.datetime.fromisoformat(d["started_at"].replace("Z", "+00:00"))
        if age < dt.timedelta(minutes=STALE_MINUTES):
            print(f"held by {d.get('holder', '?')} for cycle {d.get('cycle')} since {d['started_at']} ({int(age.total_seconds() // 60)} min)")
            return 3
        print(f"stale lock from {d['started_at']} taken over")
    cycle = int(d.get("cycle", 0)) + 1
    d.update(active=True, cycle=cycle, holder=holder, started_at=iso(now()), finished_at=None)
    save(d)
    git("add", str(LOCK))
    git("commit", "-q", "-m", f"Cycle {cycle}: start{TRAILER}")
    r = git("-c", "push.negotiate=true", "push", "-q", "origin", "main")
    if r.returncode != 0:
        git("reset", "-q", "HEAD~1")  # drop our lock commit, keep any other working-tree changes
        git("checkout", "--", str(LOCK))
        print("lock push rejected; another cycle started first", file=sys.stderr)
        return 4
    print(f"acquired cycle {cycle} as {holder}")
    return 0


def release() -> int:
    d = load()
    d.update(active=False, finished_at=iso(now()))
    save(d)
    print(f"released cycle {d.get('cycle')}")
    return 0


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    cmd = sys.argv[1]
    if cmd == "acquire":
        holder = sys.argv[sys.argv.index("--holder") + 1] if "--holder" in sys.argv else "unknown"
        return acquire(holder)
    if cmd == "release":
        return release()
    if cmd == "status":
        print(json.dumps(load(), indent=2))
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
