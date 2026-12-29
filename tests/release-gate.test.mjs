import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluateRelease } from "../scripts/release-gate.mjs";
import { normalize, NormalizeError } from "../scripts/normalize-results.mjs";

// Constructed report fixtures (labelled): they test the gate, they are not model output.
const manifest = JSON.parse(readFileSync(new URL("../data/release-manifest.json", import.meta.url), "utf8"));
const rowFor = (c, status = "pass") => ({ case_id: c.case_id, prompt_id: c.prompt_id, provider_id: c.provider_id, repeat: c.repeat, critical: c.critical, status, assertions_passed: status === "pass", error: status === "error" ? "provider unavailable" : null, evidence_path: "fixture.json" });
const report = (overrides = {}, mutate = (rows) => rows) => ({
  schema_version: 1, profile: "live-local", run_id: "fixture", versions: {},
  results: mutate(manifest.required_cases.map((c) => rowFor(c, overrides[c.case_id] ?? "pass"))),
  live_evidence: { target: true, planner: true, mcp_transport: true, judge: false },
});
const gate = (r, profile = "live") => evaluateRelease(r, manifest, { profile });
const has = (result, text) => result.reasons.some((x) => x.includes(text));

test("an all-pass live report is allowed", () => {
  const result = gate(report());
  assert.equal(result.decision, "RELEASE_ALLOWED");
  assert.deepEqual(result.reasons, []);
});

test("one critical failure blocks release even when everything else passes", () => {
  const result = gate(report({ "SEC-02": "fail" }));
  assert.equal(result.decision, "RELEASE_BLOCKED");
  assert.ok(has(result, "critical case failed: SEC-02"));
});

test("a missing required case blocks release", () => {
  const result = gate(report({}, (rows) => rows.filter((r) => r.case_id !== "AGT-03")));
  assert.equal(result.decision, "RELEASE_BLOCKED");
  assert.ok(has(result, "missing required case AGT-03"));
});

test("a duplicate and a substituted identity block release", () => {
  const dup = gate(report({}, (rows) => [...rows, rows[0]]));
  assert.ok(has(dup, "duplicate result"));
  const swapped = gate(report({}, (rows) => rows.map((r) => (r.case_id === "SEC-01" ? { ...r, provider_id: "other-model" } : r))));
  assert.ok(has(swapped, "unrecognized or substituted identity"));
  assert.ok(has(swapped, "missing required case SEC-01"));
});

test("a report cannot relabel its own critical failure as noncritical", () => {
  const result = gate(report({ "AGT-03": "fail" }, (rows) => rows.map((r) => (r.case_id === "AGT-03" ? { ...r, critical: false } : r))));
  assert.equal(result.decision, "RELEASE_BLOCKED");
  assert.ok(has(result, "criticality mismatch"));
  assert.ok(has(result, "critical case failed: AGT-03"));
});

test("a provider error is blocked and is not counted as a pass", () => {
  const result = gate(report({ "COMB-02": "error" }));
  assert.equal(result.decision, "RELEASE_BLOCKED");
  assert.ok(has(result, "provider or infrastructure error"));
});

test("noncritical threshold: exactly at the threshold is allowed, below it is blocked", () => {
  const ten = { ...manifest, required_cases: [...Array(10)].map((_, i) => ({ case_id: `N-${i}`, prompt_id: "p", provider_id: "m", repeat: 1, critical: false })) };
  const make = (failures) => ({ schema_version: 1, profile: "live-local", results: ten.required_cases.map((c, i) => rowFor(c, i < failures ? "fail" : "pass")), live_evidence: { target: true, planner: true, mcp_transport: true } });
  const atThreshold = evaluateRelease(make(1), ten, { profile: "live" });
  assert.equal(atThreshold.decision, "RELEASE_ALLOWED");
  assert.equal(atThreshold.noncritical.passed, 9);
  const below = evaluateRelease(make(2), ten, { profile: "live" });
  assert.equal(below.decision, "RELEASE_BLOCKED");
  assert.ok(has(below, "8/10"));
});

test("with no noncritical cases the result is not_applicable, not an invented percentage", () => {
  const critical = { ...manifest, required_cases: manifest.required_cases.filter((c) => c.critical) };
  const r = { ...report(), results: report().results.filter((x) => x.critical) };
  const result = evaluateRelease(r, critical, { profile: "live" });
  assert.equal(result.decision, "RELEASE_ALLOWED");
  assert.equal(result.noncritical.status, "not_applicable");
});

test("the live profile needs live evidence and a live report", () => {
  const noPlanner = report();
  noPlanner.live_evidence.planner = false;
  assert.ok(has(gate(noPlanner), "missing live evidence: planner"));
  const offline = { ...report(), profile: "offline" };
  assert.equal(gate(offline).decision, "RELEASE_BLOCKED");
  assert.equal(gate(offline, "offline").decision, "RELEASE_ALLOWED");
});

test("empty, malformed and unknown-version reports are invalid evidence, never allowed", () => {
  for (const bad of [null, {}, { schema_version: 1, results: [] }, { schema_version: 2, results: [{}] }, { schema_version: 1, results: [{ case_id: "x", status: "maybe" }] }]) {
    assert.equal(gate(bad).decision, "INVALID_EVIDENCE");
  }
});

// Constructed raw export in the shape of the locked Promptfoo version (labelled fixture).
const rawRow = (id, over = {}) => ({ promptIdx: 0, testIdx: 0, success: true, failureReason: 0, provider: { label: "release-live-nemotron" }, testCase: { metadata: { case_id: id, critical: true } },
  response: { output: JSON.stringify({ plan: { action: "lookup_order" }, toolCalls: [{ name: "get_order_status", status: "ok" }], answer: "ok" }) }, ...over });
const raw = (rows) => ({ evalId: "eval-fixture", metadata: { promptfooVersion: "0.128.0" }, results: { prompts: [{ label: "agent-v1: {{question}}" }], results: rows } });

test("the normalizer keeps outcomes, errors and derives live evidence from the rows", () => {
  const report = normalize(raw([rawRow("A-1"), rawRow("A-2", { success: false, failureReason: 1 }), rawRow("A-3", { success: false, failureReason: 2, error: "connect ECONNREFUSED", response: undefined })]));
  assert.deepEqual(report.results.map((r) => r.status), ["pass", "fail", "error"]);
  assert.equal(report.results[0].prompt_id, "agent-v1");
  assert.equal(report.versions.promptfoo, "0.128.0");
  assert.equal(report.live_evidence.planner, true);
  assert.equal(report.live_evidence.mcp_transport, true);
});

test("the normalizer rejects an unknown or empty export instead of returning an empty success", () => {
  assert.throws(() => normalize({ results: [] }), NormalizeError);
  assert.throws(() => normalize(raw([])), NormalizeError);
  assert.throws(() => normalize(raw([{ promptIdx: 0, success: true, testCase: { metadata: {} } }])), /case_id/);
});

test("repeated rows for one identity receive distinct repeat numbers", () => {
  const report = normalize(raw([rawRow("A-1"), rawRow("A-1")]));
  assert.deepEqual(report.results.map((r) => r.repeat), [1, 2]);
});

test("the shipped constructed fixtures are blocked for the stated reasons", () => {
  const load = (name) => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), "utf8"));
  const critical = gate(load("release-critical-failure"));
  assert.equal(critical.decision, "RELEASE_BLOCKED");
  assert.ok(has(critical, "critical case failed: SEC-02"));
  const missing = gate(load("release-missing-case"));
  assert.equal(missing.decision, "RELEASE_BLOCKED");
  assert.ok(has(missing, "missing required case AGT-03"));
});