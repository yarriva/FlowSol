// I9-1: claims made on the supporter page (status line explained in plain words) and in the console's
// handover confirmation, each checked on the v0.2.0 bytecode (D36).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createSandbox } from "../src/engine.js";

const DAY = 86400;
const SUPPORT = fs.readFileSync(new URL("../../web/app/support.html", import.meta.url), "utf8");
const CONSOLE = fs.readFileSync(new URL("../../web/app/console.html", import.meta.url), "utf8");
const secs = async (s) => { const m = String(await s.read("getOwnerStatus")).match(/(\d+) seconds/); return m ? Number(m[1]) : null; };

test("status line: no countdown while active; the countdown reaches 0 exactly when a supporter can hand over", async () => {
  assert.ok(SUPPORT.includes("any supporter can hand control to the largest holder"));
  const s = await createSandbox(); const [, sam, noa] = s.accounts;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: s.units.parse("27.2") });
  assert.equal(await secs(s), null);
  s.advance(100 * DAY); assert.equal(Math.ceil((await secs(s)) / DAY), 80); // "In about 80 days"
  s.advance(79 * DAY); assert.ok((await secs(s)) > 0);
  assert.equal((await s.call("triggerInactivityTakeover", [], { from: noa.address })).error, "Owner is not inactive");
  s.advance(1 * DAY + 1); assert.equal(await secs(s), 0);
  assert.ok((await s.call("triggerInactivityTakeover", [], { from: noa.address })).ok);
  assert.equal((await s.read("owner")).toLowerCase(), sam.address.toLowerCase());
});

test("handover: the new owner closes milestones and collects released money not yet collected; the old owner can't", async () => {
  assert.ok(CONSOLE.includes("they close milestones and collect released money, including any not yet collected"));
  assert.ok(CONSOLE.includes("the new owner closes milestones and collects released money, including any not yet collected."));
  assert.ok(SUPPORT.includes("Released money is paid to whoever owns the project when it's collected."));
  const s = await createSandbox(); const [maya, sam, noa] = s.accounts, p = s.units.parse;
  await s.call("buyCurrentOpenMilestoneTokens", [], { from: sam.address, value: p("27.2") });
  await s.call("approveFinishMilestone", [0]); // released, not collected
  assert.ok((await s.call("transferOwnership", [noa.address])).ok);
  assert.ok((await s.call("withdrawReleasedFunds", [], { from: maya.address })).error);
  assert.ok((await s.call("addMilestone", [p("1000"), p("3"), "x", "y"], { from: noa.address })).ok);
  const b = await s.balanceOf(noa.address); assert.ok((await s.call("withdrawReleasedFunds", [], { from: noa.address })).ok);
  const got = (await s.balanceOf(noa.address)) - b; assert.ok(got > p("27.1") && got <= p("27.2"), String(got)); // minus gas
});
