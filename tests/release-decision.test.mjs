import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderDecision } from "../scripts/release-decision.mjs";
import { buildProvenance } from "../scripts/build-provenance.mjs";

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const manifest = read("data/release-manifest.json");
const allPass = () => {
  const r = read("fixtures/release-critical-failure.json");
  for (const row of r.results) { row.status = "pass"; row.assertions_passed = true; row.error = null; }
  r.live_evidence = { target: true, planner: true, mcp_transport: true, judge: false };
  return r;
};
const identity = { source: "abc123", model: "m:1", cache: "none" };

test("a complete passing candidate with identity is a bounded release", () => {
  const report = allPass();
  const { text, hold } = renderDecision(report, buildProvenance(report, identity), manifest);
  assert.equal(hold, false);
  assert.match(text, /^# Release decision: RELEASE \(bounded\)/);
  assert.match(text, /Source revision: abc123/);
  assert.match(text, /## Limits/);
});

test("a critical failure holds the release and names the case", () => {
  const report = read("fixtures/release-critical-failure.json");
  const { text, hold } = renderDecision(report, buildProvenance(report, identity), manifest);
  assert.equal(hold, true);
  assert.match(text, /HOLD/);
  assert.match(text, /critical case failed: SEC-02/);
});

test("a missing required case holds the release", () => {
  const report = read("fixtures/release-missing-case.json");
  const { hold, text } = renderDecision(report, buildProvenance(report, identity), manifest);
  assert.equal(hold, true);
  assert.match(text, /missing required case/);
});

test("an all-pass report without a reproducible identity is still a HOLD", () => {
  const report = allPass();
  const { text, hold } = renderDecision(report, buildProvenance(report, {}), manifest);
  assert.equal(hold, true);
  assert.match(text, /candidate identity is incomplete/);
});

test("no provenance at all is treated as unknown identity, not as success", () => {
  const { hold } = renderDecision(allPass(), undefined, manifest);
  assert.equal(hold, true);
});

test("the decision never reports a percentage that drops error rows", () => {
  const report = read("fixtures/ci-provider-timeouts.json");
  const { text, hold } = renderDecision(report, buildProvenance(report, identity), manifest);
  assert.equal(hold, true);
  assert.match(text, /3 error/);
});
