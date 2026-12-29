import test from "node:test";
import assert from "node:assert/strict";
import { reviewNote } from "../scripts/check-experiment-note.mjs";
import { buildMetadata } from "../scripts/run-metadata.mjs";
import { summarizeMatrix } from "../scripts/matrix-summary.mjs";

const mk = (id, caseId, idx, over = {}) => ({
  testCase: { metadata: { case_id: caseId } },
  provider: { id, label: id },
  promptIdx: idx,
  success: true,
  latencyMs: 10,
  response: { cached: false },
  ...over,
});

const report = (cache, results, repeat = 1) => ({
  config: { providers: [{ id: "a" }, { id: "b" }], prompts: [{ id: "p1", label: "v1" }] },
  runtimeOptions: { repeat, cache },
  metadata: {},
  results: { prompts: [{ label: "v1: x" }, { label: "v1: x" }], results },
});

test("metadata counts planned calls from distinct cases and repeat", () => {
  const rs = [mk("a", "C1", 0), mk("a", "C1", 0), mk("b", "C1", 1), mk("b", "C1", 1)];
  const m = buildMetadata(report(false, rs, 2));
  assert.equal(m.planned_calls, 4);
  assert.equal(m.budget_matches_report, true);
  assert.equal(m.cache_enabled, false);
});

test("metadata flags a budget mismatch and cached results", () => {
  const rs = [mk("a", "C1", 0, { response: { cached: true } })];
  const m = buildMetadata(report(true, rs, 2));
  assert.equal(m.budget_matches_report, false);
  assert.equal(m.cached_results, 1);
});

test("matrix summary labels columns and excludes cached latency", () => {
  const rs = [mk("a", "C1", 0), mk("b", "C1", 1, { success: false, response: { cached: true } })];
  const s = summarizeMatrix(report(true, rs));
  assert.deepEqual(s.columns, ["a/v1", "b/v1"]);
});

test("note review rejects cached-as-independent and absolute claims, accepts a hedged note", () => {
  const meta = { cache_enabled: true, cached_results: 8, repeat: 1, dataset_cases: 2, budget_matches_report: true, providers: [] };
  assert.ok(reviewNote(meta, "Both runs were independent and perfectly consistent.").length >= 2);
  const ok = { ...meta, cache_enabled: false, cached_results: 0, repeat: 3 };
  assert.deepEqual(reviewNote(ok, "Fresh generations; 3 repeats does not prove determinism."), []);
});

test("note review rejects a router id described as a fixed model", () => {
  const meta = { cache_enabled: false, cached_results: 0, repeat: 3, budget_matches_report: true, providers: [{ id: "openrouter/free" }] };
  assert.equal(reviewNote(meta, "We used the same model each time.").length, 1);
});
