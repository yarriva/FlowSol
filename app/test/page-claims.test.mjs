// I6-3: the product page's claims about the next version (web/index.html, "Next template version" and
// "Security and quality checks"), each checked on the v0.2.0 bytecode. Claims about gas and contract-wallet
// refunds are pinned by the Hardhat suite (testing/test/gas-compare.test.js, template-v0.2.test.js F5).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSandbox } from "../src/engine.js";

const PAGE = fs.readFileSync(new URL("../../web/index.html", import.meta.url), "utf8").replace(/<[^>]*>/g, "");
const DAY = 86400;
async function setup() {
  const s = await createSandbox(); const [maya, sam, noa, avi] = s.accounts, p = s.units.parse;
  return { s, maya, sam, noa, avi, p, buy: (who, c) => s.call("buyCurrentOpenMilestoneTokens", [], { from: who.address, value: p(c) }) };
}
const claim = (text, fn) => test(text, async () => { assert.ok(PAGE.includes(text), "claim no longer on the page: " + text); await fn(); });

claim("each purchase is credited to the open milestone. Closing it releases that money, and the owner withdraws it.", async () => {
  const { s, maya, sam, p, buy } = await setup(); await buy(sam, "27.2");
  assert.equal(await s.read("getMilestoneFunds", [0]), p("27.2"));
  await s.call("approveFinishMilestone", [0]); assert.equal(await s.read("getReleasedFunds"), p("27.2"));
  const b = await s.balanceOf(maya.address); assert.ok((await s.call("withdrawReleasedFunds")).ok);
  assert.equal((await s.balanceOf(maya.address)) - b, p("27.2"));
});

claim("marks the project Completed or Archived once no milestone is open.", async () => {
  for (const st of [2, 3]) {
    const { s, sam, buy } = await setup(); await buy(sam, "27.2");
    assert.equal((await s.call("setProjectStatus", [st])).error, "Close the active milestone first");
    await s.call("approveFinishMilestone", [0]); assert.ok((await s.call("setProjectStatus", [st])).ok);
    assert.match(await s.read("getProjectStatus"), st === 2 ? /^Completed/ : /^Archived/);
  }
});

claim("Supply check, one open milestone at a time, no buying while paused.", async () => {
  const { s, sam, noa, p, buy } = await setup();
  assert.equal((await s.call("addMilestone", [(await s.read("getUnallocatedTokens")) + 1n, p("3"), "x", "y"])).error, "Allocation exceeds remaining supply");
  assert.ok((await s.call("addMilestone", [p("1000"), p("3"), "x", "y"])).ok);
  assert.equal((await s.call("setMilestoneStatus", [1, 0])).error, "Another milestone is active");
  await buy(sam, "27.2"); s.advance(181 * DAY); await s.call("triggerInactivityTakeover", [], { from: noa.address });
  assert.equal((await buy(noa, "2.72")).error, "Project is not active");
});

claim("after 180 days of owner inactivity, anyone can hand ownership to the largest current holder other than the owner. The ranking follows transfers, except those made by whoever runs the project", async () => { // the exception: handover-list.test.mjs (F25)
  const { s, sam, noa, avi, p, buy } = await setup(); await buy(sam, "27.2"); await buy(noa, "5.44");
  s.advance(179 * DAY); assert.equal((await s.call("triggerInactivityTakeover", [], { from: avi.address })).error, "Owner is not inactive");
  await s.call("transfer", [avi.address, p("10")], { from: sam.address });
  s.advance(2 * DAY); assert.ok((await s.call("triggerInactivityTakeover", [], { from: avi.address })).ok); // anyone, here Avi himself
  assert.equal((await s.read("owner")).toLowerCase(), avi.address.toLowerCase());
});

claim("after a handover, the new owner decides when the open milestone is done and receives its money.", async () => {
  const { s, sam, noa, p, buy } = await setup(); await buy(sam, "27.2"); s.advance(181 * DAY);
  await s.call("triggerInactivityTakeover", [], { from: noa.address });
  await s.call("updateOwnerLastActivity", [], { from: sam.address });
  assert.ok((await s.call("approveFinishMilestone", [0], { from: sam.address })).ok);
  const b = await s.balanceOf(sam.address); await s.call("withdrawReleasedFunds", [], { from: sam.address });
  assert.equal((await s.balanceOf(sam.address)) - b, p("27.2"));
});

claim("the owner can't abandon the contract, and closing a milestone now records how many tokens were really sold, in the event it logs. The milestone's own \"sold\" counter still shows the full amount, as today.", async () => {
  const { s, sam, p, buy } = await setup(); await buy(sam, "27.2");
  assert.equal((await s.call("renounceOwnership")).error, "Renouncing ownership is disabled");
  const r = await s.call("approveFinishMilestone", [0]);
  assert.deepEqual(r.logs.find((l) => l.name === "MilestoneClosed").args, ["0", String(p("10")), String(p("89990"))]);
  assert.equal((await s.read("getMilestone", [0]))[2], p("90000")); // the counter is filled on close
});

test("supporter guide: the next version also fills the counter, and logs the real figure", async () => {
  const g = fs.readFileSync(new URL("../../web/guide-supporters.html", import.meta.url), "utf8");
  assert.ok(g.includes("The next version does the same, but also records the real sales figure in the event it logs when the milestone closes."));
});

test("the page's count of browser-checked pages matches the accessibility gate", () => {
  const gate = fs.readFileSync(new URL("./a11y-browser.cjs", import.meta.url), "utf8");
  const n = [...gate.matchAll(/const (SITE|APP) = \[([^\]]*)\]/g)].reduce((t, m) => t + (m[2].match(/"[^"]+"/g) || []).length, 0);
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen"];
  assert.match(PAGE, new RegExp(`an accessibility check of ${words[n]} pages`), `the gate checks ${n} pages`);
});
