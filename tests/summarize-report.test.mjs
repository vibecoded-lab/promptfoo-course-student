import test from "node:test";
import assert from "node:assert/strict";
import { summarize } from "../scripts/summarize-report.mjs";

const report = {
  results: {
    stats: { successes: 1, failures: 1, errors: 1 },
    results: [
      { vars: { word: "READY" }, success: true, response: { output: "Thinking: x\n\nREADY" } },
      { vars: { word: "DONE" }, success: false, response: { output: "READY" }, gradingResult: { reason: "Expected output to contain DONE" } },
      { vars: { word: "HELLO" }, success: false, error: "Ollama API error: 404 Not Found" },
    ],
  },
};

test("summarize separates pass, assertion failure and provider error", () => {
  const out = summarize(report).split("\n");
  assert.equal(out[0], "passed=1 failed=1 errors=1");
  assert.match(out[1], /^PASS\s+READY\s+Thinking: x \/ READY$/);
  assert.match(out[2], /^FAIL\s+DONE\s+READY \| Expected output to contain DONE$/);
  assert.match(out[3], /^ERROR\s+HELLO\s+provider error: Ollama API error: 404/);
});

test("summarize truncates long answers unless asked for the full text", () => {
  const long = { results: { stats: {}, results: [{ vars: { word: "A" }, success: true, response: { output: "x".repeat(300) } }] } };
  assert.ok(summarize(long).split("\n")[1].endsWith("..."));
  assert.ok(!summarize(long, { full: true }).includes("..."));
});
