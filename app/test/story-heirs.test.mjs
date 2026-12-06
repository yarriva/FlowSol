// I22-2: who receives control in each story on the next version, replayed on the configurable bytecode.
// Pins the story texts "hands control to the largest holder other than the creator" (silent) and
// "control passes to the largest holder other than the creator" (latereturn), and checks every other next-version story too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";

const big = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "string" && /^\d+$/.test(v) ? BigInt(v) : v]));
const { SCENARIOS } = await import("../../web/app/scenarios.js");

async function replay(sc) {
  const s = await createSandbox({ version: "configurable", config: big(sc.config) });
  const nm = (a) => s.accounts.find((x) => x.address.toLowerCase() === String(a).toLowerCase())?.name;
  const handovers = [];
  for (const a of sc.actions) {
    if (a.advance) { s.advance(a.advance); continue; }
    const owner = nm(await s.read("owner")), bal = {};
    for (const ac of s.accounts) bal[ac.name] = await s.read("balanceOf", [ac.address]);
    const args = (a.args || []).map((x) => (x && typeof x === "object" && "$big" in x ? BigInt(x.$big) : x));
    await s.call(a.fn, args, { from: s.accounts[a.from || 0].address, value: a.value ? BigInt(a.value) : 0n });
    const heir = nm(await s.read("owner"));
    if (heir !== owner && a.fn !== "transferOwnership") {
      const top = Object.entries(bal).filter(([n]) => n !== owner).reduce((x, y) => (y[1] > x[1] ? y : x));
      handovers.push({ fn: a.fn, owner, heir, top: top[0], ownerBal: bal[owner], heirBal: bal[heir] });
    }
  }
  return { s, handovers };
}

test("story silent: control goes to Sam, the largest holder other than the creator, who holds more than Sam", async () => {
  const { handovers } = await replay(SCENARIOS.find((x) => x.id === "silent"));
  assert.equal(handovers.length, 1);
  const [h] = handovers;
  assert.deepEqual([h.fn, h.owner, h.heir, h.top], ["triggerInactivityTakeover", "Maya (creator)", "Sam", "Sam"]);
  assert.ok(h.ownerBal > h.heirBal, "the creator is the largest holder and is left out");
});

test("story latereturn: the close isn't performed, and control passes to Sam, the largest holder other than the creator", async () => {
  const sc = SCENARIOS.find((x) => x.id === "latereturn");
  const { s, handovers } = await replay(sc);
  assert.equal(handovers.length, 1);
  assert.deepEqual([handovers[0].fn, handovers[0].heir, handovers[0].top], ["approveFinishMilestone", "Sam", "Sam"]);
  assert.equal(Number((await s.read("getMilestone", [0])).status), 0, "milestone 0 is still Active (MilestoneStatus: Active, Inactive, Completed), so the close wasn't performed");
});

test("every next-version story: each handover goes to the largest holder other than the owner at that moment", async () => {
  const seen = [];
  for (const sc of SCENARIOS.filter((x) => x.contract !== "0.1.68")) {
    const { handovers } = await replay(sc);
    for (const h of handovers) { seen.push(sc.id); assert.equal(h.heir, h.top, `${sc.id}: ${h.owner} → ${h.heir}`); }
  }
  assert.deepEqual(seen, ["silent", "sockpuppet", "stale", "stale", "latereturn"]);
});
