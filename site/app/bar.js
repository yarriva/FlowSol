// Shared playground bar for the app pages: who you are, sandbox date, time travel, reset, export and import.
import { clearSaved, loadSaved } from "./session.js";
import { encodeProject, validateProject } from "./share.js";
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function mountBar(S, rerender) {
  const el = document.createElement("div");
  el.className = "playbar"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Sandbox controls");
  const css = document.createElement("style");
  css.textContent = `.playbar{background:#eef1f7;border-bottom:1px solid var(--line);font-size:.9rem}.playbar .in{width:min(1120px,calc(100% - 40px));margin:0 auto;display:flex;gap:8px 14px;align-items:center;flex-wrap:wrap;padding:8px 0}.playbar a,.playbar button{font:600 13px system-ui,sans-serif;min-height:34px;padding:0 12px;border-radius:99px;border:1.5px solid var(--line);background:#fff;color:var(--ink);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}.playbar a[aria-current]{background:var(--ink);color:#fff;border-color:var(--ink)}.playbar .sp{flex:1}.playbar textarea{width:100%;min-height:160px;font:12px ui-monospace,monospace}`;
  document.head.appendChild(css);
  const here = location.pathname.split("/").pop() || "index.html";
  const link = (href, label) => `<a href="${href}" ${here === href ? 'aria-current="page"' : ""}>${label}</a>`;
  const draw = () => {
    const d = new Date(Number(S.sb.time()) * 1000).toISOString().slice(0, 10);
    el.innerHTML = `<div class="in"><strong>Playground</strong>${link("console.html", "🛠️ Creator")}${link("support.html", "🙋 Supporter")}${link("play.html", "🎬 Scenarios")}
      <span>Sandbox date <strong>${esc(d)}</strong></span><button data-d="1">+1 day</button><button data-d="30">+30 days</button><button data-d="181">+181 days</button>
      <span class="sp"></span><button id="pb-share">Share link</button><button id="pb-export">Export</button><button id="pb-import">Import</button><button id="pb-reset">Reset</button></div>`;
    el.querySelectorAll("[data-d]").forEach((b) => b.onclick = async () => { await S.advance(+b.dataset.d * 86400); draw(); await rerender(); });
    el.querySelector("#pb-reset").onclick = () => { if (confirm("Delete this sandbox project and start again?")) { clearSaved(); location.href = "./"; } };
    el.querySelector("#pb-export").onclick = () => showText("Your sandbox project", "Copy this text to keep or share your project. Paste it into Import to restore it.", JSON.stringify(loadSaved()), false);
    el.querySelector("#pb-share").onclick = async () => { try { const url = new URL("open.html", location.href).href + (await encodeProject(loadSaved(), here === "support.html" ? "support" : "console")); showText("Share this project", "Anyone who opens this link gets a copy of this project in their own sandbox, at this point in time. The project is inside the link, so nothing is uploaded. Don't put private information in project texts.", url, false); } catch (e) { showText("Share this project", e.message, "", false); } };
    el.querySelector("#pb-import").onclick = () => showText("Import a sandbox project", "Paste a project exported from this playground.", "", true);
  };
  function showText(title, body, text, editable) {
    const dlg = document.createElement("dialog");
    dlg.innerHTML = `<h3>${esc(title)}</h3><p>${esc(body)}</p><textarea ${editable ? "" : "readonly"}>${esc(text)}</textarea><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">${editable ? '<button id="go">Import</button>' : '<button id="cp">Copy</button>'}<button id="x">Close</button></div><p class="fine" id="m"></p>`;
    document.body.appendChild(dlg); dlg.showModal();
    dlg.querySelector("#x").onclick = () => { dlg.close(); dlg.remove(); };
    const cp = dlg.querySelector("#cp"); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(text); dlg.querySelector("#m").textContent = "Copied."; } catch { dlg.querySelector("textarea").select(); dlg.querySelector("#m").textContent = "Select the text and copy it."; } };
    const go = dlg.querySelector("#go"); if (go) go.onclick = () => { try { let d; try { d = JSON.parse(dlg.querySelector("textarea").value); } catch { throw new Error("That text isn't a playground project. Paste the whole text from Export."); } try { d = validateProject(d); } catch { throw new Error("That text isn't a playground project. Paste the whole text from Export."); } localStorage.setItem("flowsol.session.v1", JSON.stringify(d)); location.reload(); } catch (e) { dlg.querySelector("#m").textContent = e.message; } };
  }
  draw();
  const header = document.querySelector("header.top"); header.after(el);
  return { redraw: draw };
}
