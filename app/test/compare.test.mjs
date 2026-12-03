// I5-1: the same story on the live 0.1.68 bytecode and the next version. The page's claims rest on these results.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import { STORIES, play, differences } from "../../web/app/compare.js";

const run = async (id) => { const st = STORIES.find((s) => s.id === id); const a = await play(createSandbox, "0.1.68", st), b = await play(createSandbox, "v0.2.0", st); return { a, b, d: differences(a, b) }; };

test("money: today the money stays in the contract, next the creator collects it", async () => {
  const { a, b, d } = await run("money");
  assert.deepEqual(d.slice(0, 2), [[], []]); // buying and closing behave the same
  assert.equal(a.rows[2].missing, true);
  assert.equal(a.rows[2].after.held, "27.2");
  assert.equal(b.rows[2].ok, true);
  assert.equal(b.rows[2].after.held, "0");
});

test("silent: today supporters can't act, next the project passes to the largest holder and is paused", async () => {
  const { a, b } = await run("silent");
  assert.equal(a.rows[2].missing, true);
  assert.deepEqual(a.rows[2].after, { held: "32.64", owner: "Maya", status: "Active" });
  assert.equal(b.rows[2].ok, true, b.rows[2].error);
  assert.deepEqual(b.rows[2].after, { held: "32.64", owner: "Sam", status: "Paused" });
});

test("end: today a project can't be completed, next the creator completes it", async () => {
  const { a, b } = await run("end");
  assert.equal(a.rows[2].missing, true);
  assert.equal(a.rows[2].after.status, "Active");
  assert.equal(b.rows[2].after.status, "Completed");
});
