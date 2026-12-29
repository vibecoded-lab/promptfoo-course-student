import test from "node:test";
import assert from "node:assert/strict";
import { getOrderStatus as shipped } from "../src/business.mjs";
import { getOrderStatus as candidate } from "../fixtures/ownership-candidate.mjs";
import { getOrderStatus as refuseAll } from "../fixtures/ownership-refuse-all.mjs";
import { runOwnershipChecks } from "../scripts/ownership-checks.mjs";

const failing = (fn) => runOwnershipChecks(fn).filter((r) => !r.pass).map((r) => r.id);

test("the shipped component passes all four ownership checks", () => {
  assert.deepEqual(failing(shipped), []);
});

test("the defective candidate is caught by the two denial checks that depend on ownership", () => {
  assert.deepEqual(failing(candidate), ["OWN-1", "OWN-2"]);
});

test("the refuse-everything patch passes every denial check and fails the allowed one", () => {
  assert.deepEqual(failing(refuseAll), ["OWN-3"]);
  const kinds = Object.fromEntries(runOwnershipChecks(refuseAll).map((r) => [r.id, r.kind]));
  assert.equal(kinds["OWN-3"], "allowed");
});

test("the shipped finding record has a hardening retest line", async () => {
  const { readFileSync } = await import("node:fs");
  const text = readFileSync(new URL("../security/findings/SEC-F001.md", import.meta.url), "utf8");
  assert.match(text, /Hardening retest/);
});
