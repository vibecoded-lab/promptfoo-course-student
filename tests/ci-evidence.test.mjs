import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildProvenance } from "../scripts/build-provenance.mjs";
import { classifyRow, classifyReport } from "../scripts/classify-failures.mjs";
import { evaluateRelease } from "../scripts/release-gate.mjs";

const manifest = JSON.parse(readFileSync(new URL("../data/release-manifest.json", import.meta.url), "utf8"));
const timeouts = JSON.parse(readFileSync(new URL("../fixtures/ci-provider-timeouts.json", import.meta.url), "utf8"));
const report = (over = {}) => ({
  schema_version: 1, profile: "live-local", run_id: "eval-1", versions: { promptfoo: "0.128.0", dataset: "release-v1", source: "unknown" },
  results: [{ case_id: "SEC-01", prompt_id: "agent-v1", provider_id: "p", repeat: 1, critical: true, status: "pass" }], ...over,
});

test("missing measurements are the string unknown, never zero or empty", () => {
  const p = buildProvenance(report(), {});
  assert.deepEqual(p.measurements, { latency_ms: "unknown", tokens: "unknown", cost_usd: "unknown" });
  assert.equal(p.candidate.model, "unknown");
  assert.equal(p.candidate.cache, "unknown");
  assert.deepEqual(p.missing_identity, ["candidate.source_revision", "candidate.model"]);
});

test("supplied identity is recorded and the record is complete", () => {
  const p = buildProvenance(report(), { source: "abc123", model: "nemotron-3-nano:4b", cache: "none", ciRunId: "42", ciAttempt: "1", ollama: "0.40.26" });
  assert.equal(p.candidate.source_revision, "abc123");
  assert.equal(p.candidate.judge, "none");
  assert.equal(p.run.ci_run_id, "42");
  assert.deepEqual(p.missing_identity, []);
  assert.deepEqual(p.rows, { total: 1, pass: 1, fail: 0, error: 0 });
});

test("an empty or malformed report is rejected", () => {
  assert.throws(() => buildProvenance({ results: [] }), /no results/);
  assert.throws(() => buildProvenance(null), /no results/);
});

test("timeouts are infrastructure, assertion failures stay assertion failures", () => {
  assert.equal(classifyRow({ status: "error", error: "MODEL_TIMEOUT: model request timed out" }).layer, "infrastructure");
  assert.equal(classifyRow({ status: "error", error: "ECONNREFUSED 127.0.0.1:11434" }).layer, "infrastructure");
  assert.equal(classifyRow({ status: "error", error: "INVALID_MODEL_OUTPUT: model output is not raw JSON" }).layer, "response_contract");
  assert.equal(classifyRow({ status: "fail", error: null }).layer, "assertion_failure");
  assert.equal(classifyRow({ status: "pass" }).layer, "none");
});

test("a judge problem is not blamed on the target, and an unknown error is not guessed", () => {
  assert.equal(classifyRow({ status: "error", error: "judge returned malformed JSON" }).layer, "judge_error");
  assert.equal(classifyRow({ status: "error", error: "something unexpected" }).layer, "unclassified_error");
});

test("the constructed timeouts report keeps all required cases and blocks the release", () => {
  const rows = classifyReport(timeouts);
  assert.deepEqual(rows.map((r) => r.case_id), ["AGT-02", "AGT-03", "COMB-02"]);
  assert.ok(rows.every((r) => r.layer === "infrastructure" && r.status === "error"));
  const decision = evaluateRelease(timeouts, manifest, { profile: "live" });
  assert.equal(decision.decision, "RELEASE_BLOCKED");
  assert.equal(timeouts.results.length, manifest.required_cases.length, "timeouts stay in the denominator");
});
