// Accessibility helpers for pages that re-render their content with innerHTML (I2-7 audit).
// 1. Focus is kept: after a re-render, the control that had focus (matched by id or data-* attribute) gets it back,
//    otherwise the status message gets it, so keyboard users don't land back at the top of the page.
// 2. Status messages are announced from one persistent live region, because a live region created together
//    with its text is not reliably announced by screen readers.
export function keepFocusAndAnnounce(root, noteId = "note") {
  const live = document.createElement("div");
  live.setAttribute("aria-live", "polite"); live.setAttribute("role", "status"); live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
  document.body.appendChild(live);
  let key = null, said = "", lastNote = null;
  const keyOf = (el) => {
    if (!el || el === root) return null;
    if (el.id) return "#" + CSS.escape(el.id);
    for (const a of el.attributes) if (a.name.startsWith("data-")) return `[${a.name}="${CSS.escape(a.value)}"]`;
    return null;
  };
  root.addEventListener("focusin", (e) => { key = keyOf(e.target); });
  new MutationObserver(() => {
    const note = document.getElementById(noteId);
    if (note) { note.removeAttribute("aria-live"); const t = note.textContent.trim(); if (t && (t !== said || note !== lastNote)) { said = t; live.textContent = ""; setTimeout(() => { live.textContent = t; }, 50); } lastNote = note; }
    if (key && (document.activeElement === document.body || !document.activeElement)) {
      const el = root.querySelector(key);
      if (el) el.focus();
      else if (note && note.textContent.trim()) { note.tabIndex = -1; note.focus(); }
    }
  }).observe(root, { childList: true, subtree: true, characterData: true });
}
