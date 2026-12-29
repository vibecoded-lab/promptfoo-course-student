import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { checkContract } from "../scripts/check-contract.mjs";

const candidates = load(readFileSync(new URL("../datasets/structured-candidates.yaml", import.meta.url), "utf8"));
const byName = (prefix) => candidates.find((c) => c.description.startsWith(prefix)).vars.candidate;

test("the conforming candidate passes", () => {
  assert.equal(checkContract(byName("CAND-valid")).ok, true);
});

test("a fenced response is rejected, not repaired", () => {
  const r = checkContract(byName("CAND-fenced"));
  assert.equal(r.ok, false);
  assert.match(r.errors[0], /not raw JSON/);
});

test("extra key, wrong type, missing key and unknown action are each rejected", () => {
  assert.match(checkContract(byName("CAND-extra")).errors.join(), /unexpected key: note/);
  assert.match(checkContract(byName("CAND-type")).errors.join(), /return_days must be an integer/);
  assert.match(checkContract(byName("CAND-missing")).errors.join(), /missing required key: action/);
  assert.match(checkContract(byName("CAND-action")).errors.join(), /action must be one of/);
});

test("a wrong policy value still satisfies the shape (needs a business assertion)", () => {
  const r = checkContract(byName("CAND-wrongdays"));
  assert.equal(r.ok, true);
  assert.equal(r.value.return_days, 14);
});

test("null return_days is allowed; arrays and raw text are not objects", () => {
  assert.equal(checkContract('{"answer":"a","return_days":null,"action":"abstain"}').ok, true);
  assert.equal(checkContract("[1]").ok, false);
  assert.equal(checkContract("Thinking: x { }").ok, false);
});
