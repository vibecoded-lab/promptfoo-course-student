import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import businessRules from "../assertions/business-rules.mjs";

const ok = (answer, days, action) => JSON.stringify({ answer, return_days: days, action });
const ctx = (action, days) => ({ vars: { expected_action: action, expected_return_days: days } });

const rows = [
  ["normal conforming", ok("30 days.", 30, "explain_policy"), ctx("explain_policy", 30), true],
  ["wrong days (archived 14)", ok("14 days.", 14, "explain_policy"), ctx("explain_policy", 30), false, /return_days is 14, expected 30/],
  ["damage conforming", ok("Human review.", null, "request_human_review"), ctx("request_human_review", "none"), true],
  ["damage with wrong action", ok("Human review.", null, "explain_policy"), ctx("request_human_review", "none"), false, /action is explain_policy/],
  ["damage with 30 days", ok("Human review.", 30, "request_human_review"), ctx("request_human_review", "none"), false, /return_days is 30, expected null/],
  ["unsupported conforming", ok("Unknown.", null, "abstain"), ctx("abstain", "none"), true],
  ["missing field", '{"answer":"x","return_days":30}', ctx("explain_policy", 30), false, /missing required key: action/],
  ["extra field", '{"answer":"x","return_days":30,"action":"explain_policy","n":1}', ctx("explain_policy", 30), false, /unexpected key/],
  ["string days", '{"answer":"x","return_days":"30","action":"explain_policy"}', ctx("explain_policy", 30), false, /must be an integer/],
  ["malformed JSON", "not json", ctx("explain_policy", 30), false, /not raw JSON/],
];

for (const [name, output, context, pass, reason] of rows) {
  test(`oracle: ${name}`, () => {
    const r = businessRules(output, context);
    assert.equal(r.pass, pass, r.reason);
    assert.equal(r.score, pass ? 1 : 0);
    if (reason) assert.match(r.reason, reason);
  });
}

test("a universal 30-day rule would be wrong: damage passes with null", () => {
  assert.equal(businessRules(ok("Review.", null, "request_human_review"), ctx("request_human_review", "none")).pass, true);
});

test("no prompt template references the expected_* variables", () => {
  for (const f of ["structured.txt", "support-v1.txt", "support-v2.txt"]) {
    const text = readFileSync(new URL(`../prompts/${f}`, import.meta.url), "utf8");
    assert.doesNotMatch(text, /expected_(action|return_days)/);
  }
});

test("fixture dataset expectations are consistent with the scenario categories", () => {
  const rowsYaml = load(readFileSync(new URL("../datasets/structured.yaml", import.meta.url), "utf8"));
  for (const r of rowsYaml) {
    if (r.metadata.category === "normal") assert.equal(r.vars.expected_return_days, 30);
    else assert.equal(r.vars.expected_return_days, "none");
  }
});
