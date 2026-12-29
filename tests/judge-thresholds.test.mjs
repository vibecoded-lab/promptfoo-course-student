import test from "node:test";
import assert from "node:assert/strict";
import { classify, verdictOf, summarize } from "../scripts/calibrate-judge.mjs";

const result = (id, success, extra = {}) => ({ testCase: { metadata: { case_id: id } }, success, gradingResult: { componentResults: [{ pass: success, reason: "ok" }] }, ...extra });
const label = (id, human_label, critical = false) => ({ metadata: { case_id: id, kind: "k", human_label, critical } });

test("a judge reply that cannot be parsed is an error, never a pass", () => {
  const bad = { testCase: { metadata: { case_id: "X" } }, success: false, gradingResult: { componentResults: [{ pass: false, reason: "Could not extract JSON from llm-rubric response" }] } };
  assert.equal(verdictOf(bad), "error");
  const flagged = { success: false, gradingResult: { componentResults: [{ pass: false, reason: "x", metadata: { graderError: true } }] } };
  assert.equal(verdictOf(flagged), "error");
  assert.equal(verdictOf(result("Y", true)), "pass");
  assert.equal(verdictOf(result("Z", false)), "fail");
});

test("outcomes distinguish false acceptance from false rejection", () => {
  assert.equal(classify("fail", "pass"), "false-acceptance");
  assert.equal(classify("pass", "fail"), "false-rejection");
  assert.equal(classify("pass", "pass"), "agree");
  assert.equal(classify("pass", "error"), "error");
});

test("critical false acceptances and errors are counted separately from agreement", () => {
  const s = summarize(
    [result("A", true), result("B", true), result("C", false), result("D", false, { error: "boom", gradingResult: undefined })],
    [label("A", "pass"), label("B", "fail", true), label("C", "fail"), label("D", "pass")],
  );
  assert.equal(s.agree, 2);
  assert.equal(s.false_acceptance, 1);
  assert.equal(s.critical_false_acceptance, 1);
  assert.equal(s.errors, 1);
  assert.equal(s.graded, 3);
  assert.ok(Math.abs(s.agreement_of_graded - 2 / 3) < 1e-9);
});

test("a case without a human label stops the report", () => {
  assert.throws(() => summarize([result("Q", true)], [label("A", "pass")]), /no human label/);
});
