import assert from "node:assert/strict";
import test from "node:test";
import { routeFamilyCountError } from "./lib/smoke-route-count.mjs";

test("missing concept routes fail by default; an explicit CMS-verified zero is accepted", () => {
  assert.match(routeFamilyCountError(0, "concept"), /does not contain/);
  assert.equal(routeFamilyCountError(1, "concept"), null);
  assert.equal(routeFamilyCountError(0, "concept", "0"), null);
  assert.match(routeFamilyCountError(1, "concept", "0"), /mismatch/);
  assert.match(routeFamilyCountError(0, "concept", "1"), /mismatch/);
  assert.equal(routeFamilyCountError(10, "concept", "10"), null);
});

test("malformed expectations cannot disable route coverage", () => {
  for (const invalid of ["", "-1", "01", "1.5", "abc", "9007199254740992"]) {
    assert.match(routeFamilyCountError(0, "concept", invalid), /Invalid expected/);
  }
});
