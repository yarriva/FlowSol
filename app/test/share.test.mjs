// Shareable links: round trip, size, and rejection of anything that isn't a sandbox project.
import { test } from "node:test";
import assert from "node:assert/strict";
import { encodeProject, decodeProject, validateProject } from "../../web/app/share.js";
import { SCENARIOS } from "../../web/app/scenarios.js";

test("every playground scenario round-trips through a link and stays short", async () => {
  for (const s of SCENARIOS) {
    const frag = await encodeProject({ config: s.config, actions: s.actions, ...(s.contract ? { contract: s.contract } : {}) }, s.open.startsWith("support") ? "support" : "console");
    const back = await decodeProject(frag);
    assert.equal(back.project.contract, s.contract, `${s.id}: the contract it runs on`); // I10-1
    assert.deepEqual(back.project.actions, JSON.parse(JSON.stringify(s.actions)), s.id);
    assert.ok(frag.length < 4000, `${s.id}: ${frag.length} chars`);
  }
});

test("links that aren't sandbox projects are refused with a plain reason", async () => {
  const s = SCENARIOS[0];
  await assert.rejects(decodeProject("#v1.console.!!!"), /valid sandbox project/);
  await assert.rejects(decodeProject("#v2.console.abc"), /incomplete or from another version/);
  await assert.rejects(decodeProject("#v1.console.AAAA"), /couldn't be read/);
  assert.throws(() => validateProject({ config: s.config, actions: [{ fn: "selfdestruct" }] }), /unknown action/);
  assert.throws(() => validateProject({ config: s.config, contract: "0.1.67", actions: [] }), /unknown contract/);
  assert.throws(() => validateProject({ config: s.config, actions: [{ fn: "transfer", args: ["Sam", { $big: "1" }] }] }), /receiver/);
  assert.throws(() => validateProject({ config: { ...s.config, totalSupply: "1e30" }, actions: [] }), /totalSupply/);
  assert.throws(() => validateProject({ config: s.config, actions: [{ fn: "buyCurrentOpenMilestoneTokens", from: 12 }] }), /who did/);
  assert.throws(() => validateProject({ config: s.config, actions: Array(301).fill({ advance: 1 }) }), /more than 300/);
});

test("extra fields are dropped from the settings", () => {
  const s = SCENARIOS[0];
  const out = validateProject({ config: { ...s.config, evil: "<script>" }, actions: [] });
  assert.equal(out.config.evil, undefined);
});
