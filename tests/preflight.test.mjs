import assert from "node:assert/strict";
import test from "node:test";
import { evaluate, parseVersion, satisfies } from "../scripts/preflight.mjs";

const RANGE = "^22.22.2 || ^24.15.0 || >=26";

test("satisfies accepts supported Node versions and rejects others", () => {
  for (const v of ["22.22.2", "24.24.0", "26.1.0"]) assert.equal(satisfies(v, RANGE), true, v);
  for (const v of ["20.11.0", "22.22.1", "23.9.0", "24.14.9"]) assert.equal(satisfies(v, RANGE), false, v);
});

test("satisfies rejects range syntax it does not understand instead of guessing", () => {
  assert.throws(() => satisfies("24.24.0", "~24.1.0"), /unsupported range/);
});

test("parseVersion rejects text that is not a version", () => {
  assert.deepEqual(parseVersion("v24.24.0"), [24, 24, 0]);
  assert.throws(() => parseVersion("latest"), /cannot parse/);
});

const base = { node: "24.24.0", nodeRange: RANGE, npm: "11.21.3", git: "2.56.1", pinned: "0.128.0", installed: "0.128.0", inRepo: true, envIgnored: true, optionalKeys: [["OPENROUTER_API_KEY", false]] };
const statusOf = (info, label) => evaluate(info).find((r) => r.label === label).status;

test("evaluate reports a version drift and a missing install as failures", () => {
  assert.equal(statusOf(base, "promptfoo"), "PASS");
  assert.equal(statusOf({ ...base, installed: "0.127.0" }, "promptfoo"), "FAIL");
  assert.equal(statusOf({ ...base, installed: null }, "promptfoo"), "FAIL");
});

test("evaluate fails when .env is not ignored and never leaks key values", () => {
  assert.equal(statusOf({ ...base, envIgnored: false }, ".env"), "FAIL");
  const text = JSON.stringify(evaluate({ ...base, optionalKeys: [["OPENROUTER_API_KEY", true]] }));
  assert.match(text, /value never shown/);
});
