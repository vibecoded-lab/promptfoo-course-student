import test from "node:test";
import assert from "node:assert/strict";
import { checkConfig, referencedVars } from "../scripts/check-vars.mjs";

const base = (vars, prompt = "Q: {{question}}") => ({
  prompts: [{ id: prompt, label: "policy" }],
  tests: [{ description: "case", vars }],
});

test("finds variables with and without filters", () => {
  assert.deepEqual(referencedVars("{{a}} {{ b | trim }} {{a}}"), ["a", "b"]);
});

test("accepts a matching variable", () => {
  assert.equal(checkConfig(base({ question: "x" })).problems.length, 0);
});

test("rejects a renamed template variable (the lecture defect)", () => {
  const { problems } = checkConfig(base({ question: "x" }, "Q: {{customer_message}}"));
  assert.ok(problems.some((p) => p.kind === "missing" && p.variable === "customer_message"));
  assert.ok(problems.some((p) => p.kind === "unused" && p.variable === "question"));
});

test("rejects a blank value and honours defaultTest vars", () => {
  assert.equal(checkConfig(base({ question: "   " })).problems[0].kind, "missing");
  const cfg = { ...base({}), defaultTest: { vars: { question: "ok" } } };
  assert.equal(checkConfig(cfg).problems.length, 0);
});

test("only checks prompts selected by a test", () => {
  const cfg = {
    prompts: [{ id: "{{word}}", label: "word" }, { id: "{{question}}", label: "policy" }],
    tests: [{ vars: { question: "x" }, prompts: ["policy"] }],
  };
  assert.equal(checkConfig(cfg).problems.length, 0);
});
