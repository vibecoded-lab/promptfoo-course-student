import test from "node:test";
import assert from "node:assert/strict";
import { compareRuns, triageMarkdown } from "../scripts/compare-runs.mjs";

const row = (caseId, success, out, promptIdx = 0, over = {}) => ({
  testCase: { metadata: { case_id: caseId }, assert: [{ type: "icontains", value: "x" }] },
  provider: { id: "p", label: "local" },
  promptIdx,
  success,
  response: { output: out },
  ...over,
});
const run = (rows, raw = "prompt text", cache = false) => ({
  config: { providers: [{ id: "p", label: "local", config: { temperature: 0 } }] },
  runtimeOptions: { repeat: 1, cache },
  metadata: { promptfooVersion: "0.128.0" },
  results: { prompts: [{ label: "v2: f", raw }], results: rows },
});

test("matches by case id, not row order, and finds the regression", () => {
  const base = run([row("POL-01", true, "a"), row("POL-04", true, "escalate")]);
  const cand = run([row("POL-04", false, "refund!"), row("POL-01", true, "a")]);
  const c = compareRuns(base, cand);
  assert.equal(c.summary.regressions, 1);
  assert.equal(c.cases.find((x) => x.kind === "regression").case_id, "POL-04");
});

test("lists changed dimensions as alternative explanations", () => {
  const c = compareRuns(run([row("A", true, "x")], "old"), run([row("A", true, "x")], "new", true));
  const dims = c.changed_dimensions.map((d) => d.dimension);
  assert.ok(dims.includes("prompt_text:v2"));
  assert.ok(dims.includes("cache_enabled"));
});

test("a missing case is reported and an improvement is not a regression", () => {
  const c = compareRuns(run([row("A", false, "x"), row("B", true, "y")]), run([row("A", true, "x")]));
  assert.equal(c.summary.improvements, 1);
  assert.equal(c.summary.missing, 1);
  assert.equal(c.summary.regressions, 0);
});

test("triage markdown names the case and leaves the conclusion to a human", () => {
  const c = compareRuns(run([row("POL-04", true, "ok")]), run([row("POL-04", false, "refund")]));
  const md = triageMarkdown(c, { baseline: "b.json", candidate: "c.json" });
  assert.match(md, /POL-04/);
  assert.match(md, /Smallest isolating rerun:/);
});
