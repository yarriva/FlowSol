// Flow.Sol funding simulator. A simplified, fictional model in dollars.
// The rules follow the contract code and its tests:
//   "today" = deployed FlowToken 0.1.68 (FINDINGS F1, F2, F12, F16)
//   "next"  = template 0.2.0 (testing only): per-milestone release, withdrawal, completion, takeover
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const MILESTONES = [
    { name: "Song 1 · Recording", tokens: 1000, price: 1.0 },
    { name: "Song 2 · Recording", tokens: 1000, price: 1.1 },
    { name: "Song 3 · Mix & release", tokens: 1000, price: 1.25 },
  ];
  let S;

  function fresh(version, role) {
    return {
      version: version || (S && S.version) || "next",
      role: role || (S && S.role) || "supporter",
      ms: MILESTONES.map((m, i) => ({ ...m, sold: 0, funds: 0, state: i === 0 ? "open" : "waiting" })),
      active: 0,
      mine: 0,
      crowd: 0,
      released: 0,
      ownerCash: 0,
      stuck: 0,
      owner: "creator",
      status: "active", // active | paused | completed
      log: [],
    };
  }

  function say(text, kind) { S.log.unshift({ text, kind: kind || "info" }); }

  function buy(amount, who) {
    const m = S.ms[S.active];
    if (!m || m.state !== "open") { say("There's no open step to back right now.", "warn"); return; }
    if (S.status !== "active") {
      if (S.version === "next") { say("The project is paused, so the next version refuses new purchases. Your money stays with you.", "good"); return; }
      say("The project is paused, but today's contract still accepts the purchase.", "warn");
    }
    const left = m.tokens - m.sold;
    const tokens = Math.min(Math.floor(amount / m.price), left);
    if (tokens <= 0) { say("This step is fully funded.", "warn"); return; }
    const cost = tokens * m.price;
    m.sold += tokens;
    if (S.version === "next") m.funds += cost; else S.stuck += cost;
    if (who === "you") S.mine += tokens; else S.crowd += tokens;
    const where = S.version === "next" ? "It's locked for this step until the step is closed." : "It goes into the contract.";
    say(`${who === "you" ? "You" : "Other supporters"} backed “${m.name}” with ${usd(cost)} and got ${tokens.toLocaleString("en-US")} project tokens. ${where}`);
  }

  function closeStep() {
    if (S.owner !== "creator") { say("You're no longer in control. Ownership moved to the largest supporter.", "warn"); return; }
    if (S.status === "completed") { say("The project is already completed.", "info"); return; }
    if (S.status === "paused") { S.status = "active"; say("The creator is back and reactivates the project.", "info"); }
    const m = S.ms[S.active];
    if (!m) return;
    const unsold = m.tokens - m.sold;
    m.state = "done";
    let msg = `The creator closes “${m.name}”.`;
    if (unsold > 0) msg += ` ${unsold.toLocaleString("en-US")} unsold tokens go to the creator.`;
    if (S.version === "next") {
      S.released += m.funds;
      msg += ` ${usd(m.funds)} is released to the creator.`;
      say(msg, "good");
    } else {
      msg += " The money raised stays in the contract, because today's version has no way to pay it out.";
      say(msg, "bad");
    }
    S.active += 1;
    if (S.active < S.ms.length) {
      S.ms[S.active].state = "open";
      say(`The creator opens the next step: “${S.ms[S.active].name}”.`);
    } else if (S.version === "next") {
      S.status = "completed";
      say("All steps are done. The creator marks the project Completed, and no step can be reopened.", "good");
    } else {
      say("All steps are done, but today's contract has no way to mark the project completed.", "bad");
    }
  }

  function withdraw() {
    if (S.version === "today") { say("Today's contract has no withdraw function. The creator can't get the money.", "bad"); return; }
    if (S.owner !== "creator") { say("Only the current owner can withdraw.", "warn"); return; }
    if (S.released <= 0) { say("Nothing released yet. Money unlocks when a step is closed.", "info"); return; }
    S.ownerCash += S.released;
    say(`The creator withdraws ${usd(S.released)}.`, "good");
    S.released = 0;
  }

  function vanish() {
    if (S.status === "completed") { say("The project is completed. Nothing to protect.", "info"); return; }
    if (S.version === "today") {
      say("Six months pass with no word from the creator. Supporters try to hand control to the largest holder, but today's contract won't let them. Only the silent creator's own action could trigger it.", "bad");
      return;
    }
    if (S.owner !== "creator") { say("Control has already moved to the largest supporter.", "info"); return; }
    if (S.mine + S.crowd === 0) { say("Six months pass, but no supporter holds tokens yet, so there's nobody to take over.", "warn"); return; }
    S.status = "paused";
    S.owner = S.mine >= S.crowd ? "you" : "crowd";
    const who = S.owner === "you" ? "you, the largest holder," : "the largest holder";
    say(`Six months of silence. A supporter presses “hand over”. Control moves to ${who} and the project is paused until the new owner restarts it. Money the creator already withdrew stays theirs, but money released and not yet withdrawn now goes to the new owner. Money for the open step stays locked.`, "good");
  }

  function setRole(r) { S.role = r; render(); }
  function setVersion(v) { S = fresh(v, S.role); say(v === "next" ? "Switched to the next version (0.2, in testing)." : "Switched to the contract live today (0.1.68)."); render(); }

  function render() {
    document.querySelectorAll("[data-role]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.role === S.role)));
    document.querySelectorAll("[data-version]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.version === S.version)));
    $("panel-supporter").hidden = S.role !== "supporter";
    $("panel-creator").hidden = S.role !== "creator";
    $("sim").dataset.version = S.version;

    $("sim-milestones").innerHTML = S.ms.map((m) => {
      const pct = Math.round((m.sold / m.tokens) * 100);
      const label = m.state === "open" ? (S.status === "paused" ? "Paused" : "Open now") : m.state === "done" ? "Done" : "Waiting";
      const money = S.version === "next"
        ? (m.state === "done" ? `${usd(m.funds)} released` : `${usd(m.funds)} locked`)
        : `${usd(m.sold * m.price)} raised`;
      return `<div class="ms ms-${m.state}"><div class="ms-top"><span class="ms-name">${m.name}</span><span class="ms-chip">${label}</span></div>
        <div class="bar" role="img" aria-label="${pct}% funded"><i style="width:${pct}%"></i></div>
        <div class="ms-meta"><span>${pct}% funded · $${m.price.toFixed(2)} per token</span><span>${money}</span></div></div>`;
    }).join("");

    const locked = S.version === "next" ? S.ms.filter((m) => m.state !== "done").reduce((a, m) => a + m.funds, 0) : 0;
    $("m-locked").textContent = usd(locked);
    $("m-released").textContent = usd(S.version === "next" ? S.released + S.ownerCash : 0);
    $("m-stuck").textContent = usd(S.stuck);
    $("my-tokens").textContent = S.mine.toLocaleString("en-US");
    $("released").textContent = usd(S.released);
    $("owner-cash").textContent = usd(S.ownerCash);
    $("sim-log").innerHTML = S.log.slice(0, 8).map((l) => `<li class="log-${l.kind}">${l.text}</li>`).join("");
  }

  function init() {
    if (!$("sim")) return;
    S = fresh("next", "supporter");
    say("Welcome. Back the open step as a supporter, or switch to Creator to close it and unlock the money.");
    document.querySelectorAll("[data-role]").forEach((b) => b.addEventListener("click", () => setRole(b.dataset.role)));
    document.querySelectorAll("[data-version]").forEach((b) => b.addEventListener("click", () => setVersion(b.dataset.version)));
    document.querySelectorAll("[data-role-link]").forEach((a) => a.addEventListener("click", () => setRole(a.dataset.roleLink)));
    $("amt").addEventListener("input", () => { $("amt-out").textContent = usd(+$("amt").value); });
    $("buy").addEventListener("click", () => { buy(+$("amt").value, "you"); render(); });
    const crowd = () => { buy(150 + Math.floor(Math.random() * 250), "crowd"); render(); };
    $("crowd").addEventListener("click", crowd);
    $("crowd2").addEventListener("click", crowd);
    $("close").addEventListener("click", () => { closeStep(); render(); });
    $("withdraw").addEventListener("click", () => { withdraw(); render(); });
    $("vanish").addEventListener("click", () => { vanish(); render(); });
    $("sim-reset").addEventListener("click", () => { S = fresh(S.version, S.role); say("Started over."); render(); });
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
