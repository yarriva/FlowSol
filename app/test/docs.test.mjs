// Canonical documents: decision numbers are unique (a collision was found and fixed in cycle 60).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("every decision number in DECISIONS.md is used once", () => {
  const s = fs.readFileSync(new URL("../../docs/project/DECISIONS.md", import.meta.url), "utf8");
  const ids = [...s.matchAll(/^(?:## |\| )(D\d+[a-z]?)\b/gm)].map((m) => m[1]);
  const dup = ids.filter((d, i) => ids.indexOf(d) !== i);
  assert.ok(ids.length > 30, "found " + ids.length);
  assert.deepEqual(dup, []);
});
