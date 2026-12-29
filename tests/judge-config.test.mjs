import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load as parse } from "js-yaml";

const cases = parse(readFileSync(new URL("../datasets/judge-candidates.yaml", import.meta.url), "utf8"));
const config = parse(readFileSync(new URL("../configs/judge.yaml", import.meta.url), "utf8"));
const required = ["30 days", "unopened", "unused", "receipt"];

test("the exact coverage check agrees with each candidate's reviewed label", () => {
  for (const c of cases) {
    const text = c.vars.candidate.toLowerCase();
    const covered = required.every((word) => text.includes(word));
    assert.equal(covered ? "pass" : "fail", c.metadata.expected_coverage, c.metadata.case_id);
  }
});

test("the judge is explicit and the exact checks remain mandatory", () => {
  const options = config.defaultTest.options.provider;
  assert.match(options.id, /^ollama:chat:/);
  const types = config.defaultTest.assert.map((a) => a.type);
  for (const t of ["llm-rubric", "factuality", "icontains-all", "not-icontains-any"]) assert.ok(types.includes(t), t);
});

test("candidates never carry the reference into the target prompt", () => {
  assert.deepEqual(config.prompts, ["{{candidate}}"]);
});
