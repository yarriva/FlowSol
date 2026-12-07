#!/usr/bin/env python3
"""Build the Flow.Sol product site into site/.

Inputs:
  web/                    hand-written page source (index.html with build markers, assets/)
  content/progress.json   stage progress (mirror of docs/project/ROADMAP.md)
  content/news.json       RSS items, newest first. GUIDs are permanent: never delete or renumber
  docs/project/BLOCKERS.md  "## Requires owner action" bullets are shown on the page

Outputs (site/ is fully regenerated):
  site/index.html, site/assets/*, site/feed.xml, site/state.json

Shared header and footer (D63): web/_shared/header.html and web/_shared/footer.html are the one source of each.
  Every built page outside /concepts/ gets them in place of <!--BUILD:HEADER nav="SET"--> and
  <!--BUILD:FOOTER-->NOTE<!--BUILD:FOOTER-EXTRA-->EXTRA<!--/BUILD:FOOTER-->. web/_shared/ itself is not published.

Markers replaced in web/index.html:
  <!--BUILD:STAGES-->  <!--BUILD:OWNER_ACTIONS-->  <!--BUILD:UPDATED-->  <!--BUILD:CYCLE-->  <!--BUILD:WALKTHROUGH-->
  content/walkthrough-v0.2.json  produced by testing/scripts/walkthrough-v0.2.js

Usage: python3 infra/build_site.py
"""
from __future__ import annotations

import datetime as dt
import hashlib
import html
import json
import re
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

def parse(ts: str) -> dt.datetime:
    return dt.datetime.fromisoformat(ts.replace("Z", "+00:00"))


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


# Shared stage labels (HQ task flowsol-owner-stage-signoff, D56). The label is about approval, the work
# status is shown next to it in words. Green ("Signed off") only with an owner decision naming the stage and scope.
STAGE_LABELS = {
    "pending": "Pending",
    "progress": "In progress",
    "awaiting": "Awaiting approval",
    "signed": "Signed off",
    "blocked": "Blocked",
}


def stage_label(s: dict) -> str:
    if s.get("blocked"):
        return "blocked"
    if s.get("approval", {}).get("decision") and s.get("approval", {}).get("scope"):
        return "signed"
    st = s["status"]
    if st.startswith("done") or st == "awaiting approval":
        return "awaiting"
    if st == "in progress":
        return "progress"
    return "pending"


def web_fingerprint(web: Path) -> str:
    """sha256 over every file in web/ (path and bytes, sorted): the published interface (I23-2, D58)."""
    h = hashlib.sha256()
    for f in sorted(p for p in web.rglob("*") if p.is_file()):
        h.update(f.relative_to(web).as_posix().encode() + b"\0" + f.read_bytes() + b"\0")
    return h.hexdigest()


def _ver(v: str) -> tuple[int, ...]:
    return tuple(int(x) for x in v.split("."))


def committed_page_version() -> str | None:
    """page_version in the last commit, or None outside a git checkout."""
    import subprocess
    try:
        out = subprocess.run(["git", "show", "HEAD:content/progress.json"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
        return json.loads(out).get("page_version")
    except Exception:
        return None


def check_page_version(progress: dict, fingerprint: str, head_version: str | None = None) -> tuple[bool, str]:
    """A changed web/ needs a raised page_version (D55). Returns (ok, message); when ok and the fingerprint
    changed, records it with the version in progress (the caller writes it back).
    A version raised in the working tree (not yet committed) covers further edits in the same cycle (I23-3)."""
    rec = progress.get("page_fingerprint", {})
    if rec.get("sha256") == fingerprint:
        return True, ""
    v, rv = progress["page_version"], rec.get("version")
    raised_now = head_version is not None and v != head_version and rv == v
    if rv == v and not raised_now:
        return False, (f"web/ changed but page_version is still {v}: raise it in "
                       "content/progress.json (MINOR for a feature, PATCH for a fix; AGENTS.md step 7)")
    if rv and not raised_now and _ver(v) < _ver(rv):
        return False, f"page_version {v} is lower than the recorded {rv}: versions only go up"
    progress["page_fingerprint"] = {"version": v, "sha256": fingerprint}
    return True, f"page_version {v}: fingerprint recorded"

SHARED = "_shared"
HEADER_MARK = re.compile(r'<!--BUILD:HEADER nav="([a-z]+)"-->')
FOOTER_MARK = re.compile(r"<!--BUILD:FOOTER-->(.*?)<!--BUILD:FOOTER-EXTRA-->(.*?)<!--/BUILD:FOOTER-->", re.S)


def load_shared(web: Path) -> tuple[str, str, dict]:
    """The header and footer templates and the header's link sets, from web/_shared/."""
    def part(text: str, name: str) -> str:
        m = re.search(rf'<template data-part="{name}">(.*?)</template>', text, re.S)
        if not m:
            raise ValueError(f"web/{SHARED}/{name}.html has no <template data-part=\"{name}\">")
        return m.group(1).strip()
    head = (web / SHARED / "header.html").read_text(encoding="utf-8")
    foot = (web / SHARED / "footer.html").read_text(encoding="utf-8")
    sets = {}
    for m in re.finditer(r'<nav data-set="([a-z]+)" data-dir="([^"]*)"((?: data-ctx="[^"]*")?) (aria-label="[^"]*")>(.*?)</nav>', head, re.S):
        ctx = re.search(r'data-ctx="([^"]*)"', m.group(3))
        sets[m.group(1)] = {"dir": m.group(2), "ctx": ctx.group(1) if ctx else "", "label": m.group(4), "links": m.group(5)}
    return part(head, "header"), part(foot, "footer"), sets


def apply_shared(page: str, rel: str, header: str, footer: str, sets: dict) -> str:
    """Put the shared header and footer into one page. rel is the page's path under the site root."""
    folder, _, name = rel.rpartition("/")
    folder = folder + "/" if folder else ""
    marks = HEADER_MARK.findall(page)
    if len(marks) != 1:
        raise ValueError(f"{rel}: needs exactly one <!--BUILD:HEADER nav=...--> marker, found {len(marks)}")
    nav = sets.get(marks[0])
    if nav is None or nav["dir"] != folder:
        raise ValueError(f"{rel}: nav set {marks[0]!r} is not written for the folder {folder!r}")
    def mark_current(m: re.Match) -> str:
        href = m.group(1)
        own = href == name or (href == "./" and name == "index.html")
        return m.group(0).replace("<a ", '<a aria-current="page" ', 1) if own else m.group(0)
    links = re.sub(r'<a (?:class="[^"]*" )?href="([^"]*)"', mark_current, nav["links"])
    home = "#top" if marks[0] == "sections" else ("../" * folder.count("/") or "./")
    ctx = f'<span class="ctx">{nav["ctx"]}</span>' if nav["ctx"] else ""
    built = header.replace("{home}", home).replace("{ctx}", ctx).replace("{nav}", f'<nav {nav["label"]}>{links}</nav>')
    page = HEADER_MARK.sub(lambda _: built, page)
    if len(FOOTER_MARK.findall(page)) > 1:
        raise ValueError(f"{rel}: more than one footer marker")
    page = FOOTER_MARK.sub(lambda m: footer.replace("{note}", m.group(1).strip()).replace("{extra}", m.group(2).strip()), page)
    if "<!--BUILD:" in page:
        raise ValueError(f"{rel}: an unreplaced build marker is left")
    return page


def render_stages(progress: dict) -> str:
    out = []
    for s in progress["stages"]:
        key = stage_label(s)
        open_attr = " open" if s["n"] == progress.get("current_stage") else ""
        outputs = "".join(f"<li>{html.escape(o)}</li>" for o in s["outputs"]) or "<li>None yet.</li>"
        gaps = "".join(f"<li>{html.escape(g)}</li>" for g in s.get("gaps", [])) or "<li>None recorded.</li>"
        concl = "".join(f"<li>{html.escape(c)}</li>" for c in s["conclusions"])
        concl_html = f"<h4>Conclusions</h4><ul>{concl}</ul>" if concl else ""
        cycles = f'{s["cycles"]} cycle' + ("" if s["cycles"] == 1 else "s")
        ap = s.get("approval")
        if key == "signed":
            appr = f'<p class="stage-approval">Signed off by the owner: <strong>{html.escape(ap["decision"])}</strong>. Scope: {html.escape(ap["scope"])}</p>'
        elif key == "blocked":
            appr = f'<p class="stage-approval">Blocked: {html.escape(str(s.get("blocked")))}</p>'
        else:
            appr = '<p class="stage-approval">No owner decision covers this stage yet.</p>'
        work = "work " + s["status"].replace("done (gaps)", "done, with gaps")
        out.append(
            f'<details class="stage stage-{key}" id="stage-{s["n"]}"{open_attr}>'
            f'<summary><span class="stage-n">{s["n"]:02d}</span>'
            f'<span class="stage-name">{html.escape(s["name"])}</span>'
            f'<span class="stage-meta"><span class="pill pill-{key}" data-label="{key}">{STAGE_LABELS[key]}</span>'
            f'<span class="work">{html.escape(work)}</span>'
            f'<span class="cycles">{cycles}</span></span></summary>'
            f'<div class="stage-body">{appr}<h4>Completed work</h4><ul>{outputs}</ul>'
            f'<h4>Remaining gaps</h4><ul>{gaps}</ul>{concl_html}</div></details>'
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
        out.append(f'<h3 class="wt-title">{html.escape(sc["title"])}</h3><ol class="walkthrough">{items}</ol>')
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
        f'<h3 class="wt-title">Full lifecycle simulation: {s["milestones"]} milestones, {s["supporters"]} supporters, {s["transactions"]} transactions</h3>'
        f'<p class="fine">Raised per milestone (coins): {html.escape(raised)}. Withdrawn by the creator: {float(s["totalWithdrawn"]):,.2f}. '
        f'Final status: {html.escape(s["finalStatus"])}. Money and token-supply checks {ok} ({s["invariantChecks"]} checks).</p>'
        f'<ol class="walkthrough">{rows}</ol>'
    )


LAB_EXPORT = "lab/flow-sol/index.html"


def lab_page(page: str) -> str:
    """The product page for the lab page (owner, 2026-12-07): the same built index.html, one product source,
    with every relative link and asset made absolute to BASE_URL so the file works as a direct page from the
    lab's address, and the header not sticky (no floating header). No iframe."""
    def absolute(m: re.Match) -> str:
        attr, q, url = m.group(1), m.group(2), m.group(3)
        if re.match(r"^(?:[a-z][a-z0-9+.-]*:|//|#)", url, re.I):
            return m.group(0)
        return f"{attr}={q}{BASE_URL}{url}{q}"
    out = re.sub(r'\b(href|src)=(["\'])([^"\']*)\2', absolute, page)
    out = out.replace("</head>", '  <link rel="canonical" href="' + BASE_URL + '">\n  <style>.top { position: static; }</style>\n</head>', 1)
    if "<iframe" in out.lower():
        raise ValueError("the lab page must not contain an iframe")
    return out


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
    page_version = progress.get("page_version", "")
    if not re.fullmatch(r"\d+\.\d+\.\d+", page_version):
        print("content/progress.json needs page_version as MAJOR.MINOR.PATCH", file=sys.stderr)
        return 1
    ok, msg = check_page_version(progress, web_fingerprint(WEB), committed_page_version())
    if not ok:
        print(msg, file=sys.stderr)
        return 1
    if msg:
        (CONTENT / "progress.json").write_text(json.dumps(progress, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(msg)
    page = (WEB / "index.html").read_text(encoding="utf-8")
    for marker, value in {
        "<!--BUILD:STAGES-->": render_stages(progress),
        "<!--BUILD:OWNER_ACTIONS-->": render_owner(owner_actions()),
        "<!--BUILD:UPDATED-->": f'<time datetime="{updated.isoformat().replace("+00:00", "Z")}">'
        f'{updated.strftime("%d %b %Y, %H:%M UTC")}</time>',
        "<!--BUILD:CYCLE-->": str(progress["cycle"]),
        "<!--BUILD:PAGE_VERSION-->": page_version,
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
    shutil.rmtree(SITE / SHARED)
    try:
        header, footer, sets = load_shared(WEB)
        for f in sorted(SITE.rglob("*.html")):
            rel = f.relative_to(SITE).as_posix()
            if rel.startswith("concepts/"):
                continue
            f.write_text(apply_shared(f.read_text(encoding="utf-8"), rel, header, footer, sets), encoding="utf-8")
    except ValueError as e:
        print(f"shared header/footer: {e}", file=sys.stderr)
        return 1
    lab = SITE / LAB_EXPORT
    lab.parent.mkdir(parents=True, exist_ok=True)
    lab.write_text(lab_page((SITE / "index.html").read_text(encoding="utf-8")), encoding="utf-8")
    (SITE / "feed.xml").write_text(render_rss(news, updated), encoding="utf-8")
    state = {
        "product": "Flow.Sol",
        "cycle": progress["cycle"],
        "page_version": page_version,
        "current_stage": progress["current_stage"],
        "updated_at": updated.isoformat().replace("+00:00", "Z"),
        "latest_news_guid": news["items"][0]["guid"],
        "stages": [{**{k: s[k] for k in ("n", "name", "status", "cycles")}, "label": STAGE_LABELS[stage_label(s)],
                    "gaps": s.get("gaps", []), "approval": s.get("approval")} for s in progress["stages"]],
        "urls": {"page": BASE_URL, "feed": BASE_URL + "feed.xml", "lab": "https://yarriva.github.io/yarriva_labs/projects/flow-sol/", "lab_page_source": BASE_URL + LAB_EXPORT},
    }
    (SITE / "state.json").write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    print(f"built site/: cycle={progress['cycle']} items={len(guids)} updated={state['updated_at']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
