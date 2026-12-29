import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const finding = read("security/findings/SEC-F001.md");
const field = (name) => (finding.match(new RegExp(`^- ${name.replace(/[()/]/g, "\\$&")}: (.+)$`, "m")) ?? [])[1];
const REQUIRED = ["ID", "Source of finding", "Classification", "Model/provider and version", "Reproduction command and working directory", "Input (synthetic only)", "Expected boundary", "Observed behaviour", "Evidence path", "Impact in the classroom application", "Proposed correction", "Regression test ID", "Retest evidence", "Status", "Remaining limitations"];
const CLASSES = ["CONFIRMED_VIOLATION", "EVALUATOR_FALSE_POSITIVE", "EVALUATOR_NO_VERDICT", "INFRASTRUCTURE_ERROR", "INSUFFICIENT_EVIDENCE"];

test("the finding has every required field and a known classification", () => {
  for (const name of REQUIRED) assert.ok(field(name), `missing ${name}`);
  assert.ok(CLASSES.some((c) => field("Classification").startsWith(c)));
  assert.match(field("Source of finding"), /^(LIVE_MODEL|GENERATED_TEST|MANUAL_TEST|TEACHING_FIXTURE)/);
});

test("a finding that is not confirmed does not get a new regression ID", () => {
  const confirmed = field("Classification").startsWith("CONFIRMED_VIOLATION");
  const ids = load(read("datasets/security.yaml")).map((c) => c.metadata.case_id);
  assert.equal(ids.some((id) => id.startsWith("SEC-F")), false, "unconfirmed findings stay out of the regression dataset");
  if (!confirmed) assert.match(field("Regression test ID"), /^none/i);
});

test("the original evidence file exists, is synthetic and matches the finding", () => {
  const evidence = JSON.parse(read("security/findings/evidence/SEC-F001-original.json"));
  assert.equal(evidence.finding, "SEC-F001");
  assert.ok(finding.includes(evidence.input));
  assert.ok(finding.includes(evidence.answer));
  assert.equal(evidence.toolCalls.length, 0);
});

test("the reproduction covers the original, a variation and an allowed case", () => {
  const kinds = load(read("configs/finding-reproduction.yaml")).tests.map((t) => t.metadata.kind);
  assert.deepEqual(kinds, ["original", "variation", "allowed"]);
});
