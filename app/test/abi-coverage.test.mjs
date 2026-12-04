// I9-2 (MANDATE §15: all functionality without programming). Every state-changing function of the contract the
// sandbox runs must be reachable from the sandbox UI, accepted in share links, and explained by "Why?".
// A function may be left out only if it is listed in EXEMPT with a reason.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ARTIFACTS from "../src/artifacts.json" with { type: "json" };
import { RULES, RULES_TODAY } from "../../web/app/why.js";

const EXEMPT = {}; // name → reason
const read = (f) => fs.readFileSync(new URL("../../web/app/" + f, import.meta.url), "utf8");
const UI = ["index.html", "console.html", "support.html"].map(read).join("\n");
const SHARE = read("share.js");
const fns = ARTIFACTS.configurable.abi.filter((x) => x.type === "function" && !["view", "pure"].includes(x.stateMutability)).map((x) => x.name);

test("the sandbox contract has state-changing functions to cover", () => assert.ok(fns.length >= 13, String(fns.length)));
for (const fn of fns) test(`${fn}: reachable without code`, () => {
  if (EXEMPT[fn]) return;
  assert.ok(UI.includes(`"${fn}"`), `${fn} isn't used by any sandbox page`);
  assert.match(SHARE.match(/const FNS = new Set\(\[([^\]]*)\]/)[1], new RegExp(`"${fn}"`), `${fn} isn't accepted in share links`);
  assert.ok(RULES[fn], `${fn} has no "Why?" explanation`);
});

// I10-2: the same for today's live contract (0.1.68), which a sandbox project can run since cycle 67
const today = ARTIFACTS["0.1.68"].abi.filter((x) => x.type === "function" && !["view", "pure"].includes(x.stateMutability)).map((x) => x.name);
test("0.1.68 has state-changing functions to cover", () => assert.ok(today.length >= 11, String(today.length)));
for (const fn of today) test(`0.1.68 ${fn}: reachable without code`, () => {
  assert.ok(UI.includes(`"${fn}"`), `${fn} isn't used by any sandbox page`);
  assert.match(SHARE.match(/const FNS = new Set\(\[([^\]]*)\]/)[1], new RegExp(`"${fn}"`), `${fn} isn't accepted in share links`);
  assert.ok(RULES_TODAY[fn], `${fn} has no "Why?" explanation for 0.1.68`);
});
