// Shared playground bar for the app pages: who you are, sandbox date, time travel, reset, export and import.
import { clearSaved, loadSaved, replaceCurrent, listShelf, restoreFromShelf, removeFromShelf } from "./session.js";
import { encodeProject, validateProject } from "./share.js";
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function mountBar(S, rerender) {
  const el = document.createElement("div");
  el.className = "playbar"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Sandbox controls");
  const css = document.createElement("style");
  css.textContent = `.playbar{background:rgba(255,255,255,.025);border-bottom:1px solid var(--line);font-size:.86rem}.playbar .in{width:min(1140px,calc(100% - 40px));margin:0 auto;display:flex;gap:8px 10px;align-items:center;flex-wrap:wrap;padding:9px 0}.playbar .lbl{color:var(--muted);text-transform:uppercase;letter-spacing:.14em;font-size:.7rem;font-weight:600;margin-right:4px}.playbar .date{display:inline-flex;align-items:center;gap:8px;padding:0 6px 0 2px;color:var(--muted)}.playbar .date strong{color:var(--ink);font-variant-numeric:tabular-nums}.playbar button{font:500 13px var(--font);min-height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line-2);background:transparent;color:var(--ink);cursor:pointer;transition:background .2s,border-color .2s}.playbar button:hover{background:rgba(255,255,255,.06);border-color:rgba(116,228,198,.4)}.playbar .sp{flex:1}.playbar .grp{display:inline-flex;gap:6px;align-items:center}.playbar #pb-share{border-color:rgba(116,228,198,.5);color:var(--accent)}.playbar textarea{width:100%;min-height:160px;font:12px var(--mono);border:1px solid var(--line-2);border-radius:12px;padding:10px}`;
  document.head.appendChild(css);
  const here = location.pathname.split("/").pop() || "index.html";
  const draw = () => {
    const d = new Date(Number(S.sb.time()) * 1000).toISOString().slice(0, 10);
    el.innerHTML = `<div class="in"><span class="lbl">Sandbox clock</span><span class="date">Today is <strong>${esc(d)}</strong></span><span class="grp"><button data-d="1">+1 day</button><button data-d="30">+30 days</button><button data-d="181">+181 days</button></span>
      <span class="sp"></span><span class="grp"><button id="pb-projects">Projects${listShelf().length ? ` (${listShelf().length + 1})` : ""}</button><button id="pb-share">Share link</button><button id="pb-export">Export</button><button id="pb-import">Import</button><button id="pb-reset">Reset</button></span></div>`;
    el.querySelectorAll("[data-d]").forEach((b) => b.onclick = async () => { await S.advance(+b.dataset.d * 86400); draw(); await rerender(); });
    el.querySelector("#pb-reset").onclick = () => { if (confirm("Start a new project? This one stays under Projects, so you can come back to it.")) { clearSaved(); location.href = "./"; } };
    el.querySelector("#pb-export").onclick = () => showText("Your sandbox project", "Copy this text to keep or share your project. Paste it into Import to restore it.", JSON.stringify(loadSaved()), false);
    el.querySelector("#pb-share").onclick = async () => { try { const url = new URL("open.html", location.href).href + (await encodeProject(loadSaved(), here === "support.html" ? "support" : "console")); showText("Share this project", "Anyone who opens this link gets a copy of this project in their own sandbox, at this point in time. The project is inside the link, so nothing is uploaded. Don't put private information in project texts.", url, false); } catch (e) { showText("Share this project", e.message, "", false); } };
    el.querySelector("#pb-projects").onclick = showProjects;
    el.querySelector("#pb-import").onclick = () => showText("Import a sandbox project", "Paste a project exported from this playground.", "", true);
  };
  function showProjects() {
    const dlg = document.createElement("dialog"), cur = loadSaved();
    const when = (t) => new Date(t).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    const draw = () => {
      const l = listShelf();
      dlg.innerHTML = `<h3>Your sandbox projects</h3><p>They're kept only in this browser. Opening one keeps the current project here too.</p>
        <ul class="shelf"><li class="cur"><div><strong>${esc(cur?.config?.project || "No project")}</strong><small>Open now · ${(cur?.actions || []).length} steps</small></div></li>
        ${l.map((x, i) => `<li><div><strong>${esc(x.name)}</strong><small>${x.last ? `Last: ${esc(x.last)} · ` : ""}${x.steps} steps · put aside ${esc(when(x.savedAt))}</small></div><span><button data-open="${i}">Open</button><button data-del="${i}" aria-label="Delete ${esc(x.name)}">Delete</button></span></li>`).join("")}</ul>
        ${l.length ? "" : '<p class="fine">No other projects yet. When you create a new project, open a link or play a story, the current one is kept here.</p>'}
        <div style="display:flex;justify-content:flex-end;margin-top:10px"><button id="x">Close</button></div>`;
      dlg.querySelector("#x").onclick = () => { dlg.close(); dlg.remove(); };
      dlg.querySelectorAll("[data-open]").forEach((b) => b.onclick = () => { if (restoreFromShelf(+b.dataset.open)) location.reload(); });
      dlg.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => { const it = listShelf()[+b.dataset.del]; if (it && confirm(`Delete “${it.name}” for good?`)) { removeFromShelf(+b.dataset.del); draw(); draw2(); dlg.querySelector("#x").focus(); } });
    };
    const draw2 = () => { const pb = el.querySelector("#pb-projects"); if (pb) pb.textContent = `Projects${listShelf().length ? ` (${listShelf().length + 1})` : ""}`; };
    document.body.appendChild(dlg); draw(); dlg.showModal();
  }
  function showText(title, body, text, editable) {
    const dlg = document.createElement("dialog");
    dlg.innerHTML = `<h3>${esc(title)}</h3><p>${esc(body)}</p><textarea ${editable ? "" : "readonly"}>${esc(text)}</textarea><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">${editable ? '<button id="go">Import</button>' : '<button id="cp">Copy</button>'}<button id="x">Close</button></div><p class="fine" id="m"></p>`;
    document.body.appendChild(dlg); dlg.showModal();
    dlg.querySelector("#x").onclick = () => { dlg.close(); dlg.remove(); };
    const cp = dlg.querySelector("#cp"); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(text); dlg.querySelector("#m").textContent = "Copied."; } catch { dlg.querySelector("textarea").select(); dlg.querySelector("#m").textContent = "Select the text and copy it."; } };
    const go = dlg.querySelector("#go"); if (go) go.onclick = () => { try { let d; try { d = JSON.parse(dlg.querySelector("textarea").value); } catch { throw new Error("That text isn't a playground project. Paste the whole text from Export."); } try { d = validateProject(d); } catch { throw new Error("That text isn't a playground project. Paste the whole text from Export."); } replaceCurrent(d); location.reload(); } catch (e) { dlg.querySelector("#m").textContent = e.message; } };
  }
  draw();
  const header = document.querySelector("header.top"); header.after(el);
  return { redraw: draw };
}
