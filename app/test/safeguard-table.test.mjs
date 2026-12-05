// I14-1: the safeguard table (web/app/safeguard.html) shows these runs. Each cell is pinned here, so the page
// and the tests can't drift apart: the page calls the same buildTable().
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSandbox } from "../src/engine.js";
import { CASES, COLUMNS, buildTable, summarize } from "../../web/app/safeguard.js";

const EXPECT = {
  //            today: 0.1.68        next: 0.2.0             P-S1
  market:      [["Sam", "0", true], ["Avi", "10", false], ["Noa", "2", false]],
  wallet:      [["Sam", "10", false], ["Omer", "89990", true], ["Sam", "10", false]],
  puppetbuys:  [["Omer", "18.382352941176470588", true], ["Omer", "18.382352941176470588", true], ["Omer", "18.382352941176470588", true]],
  lastminute:  [["Avi", "18.382352941176470588", true], ["Avi", "18.382352941176470588", true], ["Sam", "10", false]],
  justbefore:  [["Avi", "18.382352941176470588", true], ["Avi", "18.382352941176470588", true], ["Avi", "18.382352941176470588", true]],
  formerowner: [["Sam", "10", false], ["Maya", "89984", true], ["Noa", "6", false]],
  staleowner:  [["Sam", "0", true], ["Sam", "0", true], ["Sam", "0", true]],
};

test("every case and column is covered, in the page's order", () => {
  assert.deepEqual(CASES.map((c) => c.story), Object.keys(EXPECT));
  assert.deepEqual(COLUMNS.map((c) => c.id), ["0.1.68", "configurable", "v0.2-committed"]);
});

test("each cell: who controls the project at the end, their tokens, and whether that is a concern", async () => {
  const rows = await buildTable(createSandbox);
  for (const r of rows) assert.deepEqual(r.cells.map((x) => [x.owner, x.tokens, x.concern]), EXPECT[r.story], r.story);
});

test("today's column: after a handover the project is paused, so a second handover is refused", async () => {
  const rows = await buildTable(createSandbox);
  for (const id of ["formerowner", "staleowner"]) {
    const today = rows.find((r) => r.story === id).cells[0];
    const refused = today.steps.filter((s) => !s.missing && !s.ok);
    assert.ok(refused.length >= 1, id);
    for (const s of refused) assert.equal(s.error, "Project is not active", id);
  }
  // the only other step that doesn't happen today: collecting released money, which today's contract lacks
  const puppet = rows.find((r) => r.story === "puppetbuys").cells[0];
  assert.deepEqual(puppet.steps.filter((s) => s.missing).map((s) => s.say), ["Maya collects the money raised, 77.2 coins"]);
  for (const r of rows) for (const x of r.cells.slice(1)) assert.equal(x.steps.every((s) => s.ok), true, `${r.story} ${x.version}`);
});

// I15-1: what control is worth, per cell: [taken out, overall for the one in control, both creator wallets together]
const MONEY = {
  market:      [["0", "-27.2"], ["32.64", "+32.64"], ["32.64", "+27.2"]],
  wallet:      [["0", "-27.2", "0"], ["27.2", "+27.2", "+27.2"], ["27.2", "0", "0"]],
  puppetbuys:  [["0", "-50", "-50"], ["0", "-50", "+27.2"], ["0", "-50", "+27.2"]],
  lastminute:  [["0", "-50"], ["77.2", "+27.2"], ["77.2", "+50"]],
  justbefore:  [["0", "-50"], ["77.2", "+27.2"], ["77.2", "+27.2"]],
  formerowner: [["0", "-27.2"], ["40.8", "+40.8"], ["40.8", "+27.2"]],
  staleowner:  [["0", "-27.2"], ["40.8", "+13.6"], ["40.8", "+13.6"]],
};

test("each cell: what the one in control can take out, and the coins overall", async () => {
  const rows = await buildTable(createSandbox);
  for (const r of rows) assert.deepEqual(r.cells.map((x) => [x.takeOut, x.net, ...(x.pairNet !== undefined ? [x.pairNet] : [])]), MONEY[r.story], r.story);
  // every cell's money is withdrawn in full: nothing is left in the contract after the next version and P-S1 pay out
  for (const r of rows) for (const x of r.cells.slice(1)) assert.equal(x.held, "0", `${r.story} ${x.version}`);
  assert.deepEqual(summarize(rows).map((x) => [x.concerns, x.paysOut]), [[5, false], [6, true], [3, true]]);
});
