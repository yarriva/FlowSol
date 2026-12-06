// Flow.Sol main page · "Crowdfunding vs Flow.Sol" comparison (D22, I25-2).
// Brought from concept D (/concepts/d-side-by-side/) into the shared style. Simplified illustration in
// pretend dollars: one generic all-or-nothing campaign against the next version's milestone release.
(() => {
  const $ = (id) => document.getElementById(id);
  if (!$("vs-m")) return;
  const plan = [{ m: 1, amt: 3000, close: 3 }, { m: 4, amt: 3500, close: 7 }, { m: 8, amt: 3500, close: 11 }];
  let silent = false;
  const usd = (n) => "$" + n.toLocaleString("en-US");
  function flowState(month) {
    let locked = 0, released = 0, notRaised = 0; const bars = [];
    plan.forEach((p) => {
      const raised = month >= p.m && !(silent && p.m > 5);
      const closed = raised && month >= p.close && !(silent && p.close > 5);
      if (!raised) notRaised += p.amt; else if (closed) released += p.amt; else locked += p.amt;
      bars.push({ from: p.m, to: closed ? p.close : Math.max(month, p.m), state: !raised ? "none" : closed ? "rel" : "lock", amt: p.amt });
    });
    return { locked, released, notRaised, bars };
  }
  const pct = (x) => (x / 12) * 100 + "%";
  function draw() {
    const month = +$("vs-m").value; $("vs-mlabel").textContent = "Month " + month;
    const ticks = Array.from({ length: 13 }, (_, i) => `<span class="vs-tick" style="left:${pct(i)}">${i}</span>`).join("");
    const now = `<span class="vs-now" style="left:${pct(month)}"></span>`;
    const raisedC = month >= 1, releasedC = month >= 2;
    const cbar = raisedC ? `<span class="vs-bar ${silent && month > 5 ? "gone" : ""}" style="left:${pct(1)};width:${pct(11)};height:56px"></span>` : "";
    $("vs-tc").innerHTML = `<span class="vs-axis"></span>${ticks}${cbar}${now}`;
    const fs = flowState(month);
    $("vs-tf").innerHTML = `<span class="vs-axis"></span>${ticks}` + fs.bars.filter((b) => b.state !== "none").map((b) =>
      `<span class="vs-bar ${b.state === "lock" ? "locked" : ""}" style="left:${pct(b.from)};width:${pct(Math.max(0.4, b.to - b.from))};height:${Math.round(b.amt / 3500 * 56)}px"></span>`).join("") + now;
    let cb, ct, fb, ft;
    if (!raisedC) { cb = "$0"; ct = "The campaign is being prepared."; }
    else if (!releasedC) { cb = usd(10000); ct = "All $10,000 is pledged up front, for songs nobody has heard yet."; }
    else if (silent && month > 5) { cb = usd(10000) + " gone"; ct = "The creator went silent. The whole amount was already handed over in month 2. Supporters usually have little recourse."; }
    else { cb = usd(10000) + " with creator"; ct = month >= 11 ? "If all goes well, the album is out. Supporters relied on trust for eleven months." : "The money is with the creator. Supporters wait for updates."; }
    if (silent && month > 5) {
      fb = `${usd(fs.released)} released · ${usd(fs.locked)} locked`;
      ft = `The creator went silent. Only song one's ${usd(3000)} was released, after it was delivered. Song two's money stays locked, later steps were never raised, and after 180 days of inactivity anyone can hand control to the largest holder other than the creator, who can then close song two and collect its money.`;
    } else if (month === 0) { fb = "$0"; ft = "Three milestones are planned: song one, song two, the release."; }
    else {
      fb = `${usd(fs.released)} released · ${usd(fs.locked)} locked`;
      ft = fs.notRaised > 0 ? `Supporters pay only for the open step. ${usd(fs.notRaised)} hasn't been asked for yet. Money for a step is released when that step is closed.` : "All three steps have been funded and delivered one at a time, each in public.";
    }
    $("vs-cbig").textContent = cb; $("vs-ctext").textContent = ct; $("vs-fbig").textContent = fb; $("vs-ftext").textContent = ft;
    // One short summary on the slider itself (read as its value), instead of announcing both cards on every step.
    $("vs-m").setAttribute("aria-valuetext", `Month ${month}. Typical campaign: ${cb}. Flow.Sol: ${fb}.`);
    return { cb, ct, fb, ft, month };
  }
  $("vs-m").addEventListener("input", draw);
  $("vs-silent").addEventListener("click", (e) => {
    silent = !silent; e.currentTarget.setAttribute("aria-pressed", String(silent));
    if (silent && +$("vs-m").value < 7) $("vs-m").value = 9;
    const r = draw();
    $("vs-say").textContent = `${silent ? "The creator goes silent in month 5." : "The creator keeps working."} Month ${r.month}. Typical campaign: ${r.cb}. ${r.ct} Flow.Sol: ${r.fb}. ${r.ft}`;
  });
  draw();
})();
