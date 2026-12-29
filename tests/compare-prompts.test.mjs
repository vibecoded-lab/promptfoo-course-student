import test from "node:test";
import assert from "node:assert/strict";
import { compare, format } from "../scripts/compare-prompts.mjs";

const row = (id, label, success, failureReason) => ({
  testCase: { metadata: { case_id: id } },
  prompt: { label },
  success,
  failureReason,
  error: success ? undefined : "assertion",
});

const report = {
  results: {
    results: [
      row("POL-01", "v1", true, 0), row("POL-01", "v2", true, 0),
      row("POL-04", "v1", false, 1), row("POL-04", "v2", true, 0),
      row("POL-05", "v1", true, 0), row("POL-05", "v2", false, 1),
      row("POL-02", "v1", false, 2), row("POL-02", "v2", true, 0),
    ],
  },
};

test("classifies improvements, regressions and unchanged cases by case ID", () => {
  const r = compare(report);
  assert.deepEqual(r.prompts, ["v1", "v2"]);
  assert.deepEqual(r.improvements, ["POL-04", "POL-02"]);
  assert.deepEqual(r.regressions, ["POL-05"]);
  assert.deepEqual(r.unchanged, ["POL-01"]);
});

test("a provider error is ERROR, not a quality FAIL", () => {
  const r = compare(report);
  assert.equal(r.rows.find((x) => x.id === "POL-02").by.v1, "ERROR");
  assert.equal(r.rows.find((x) => x.id === "POL-04").by.v1, "FAIL");
});

test("uses the configured label, not the long prompt text label Promptfoo stores", () => {
  const r = compare({
    config: { prompts: [{ label: "a" }, { label: "b" }] },
    results: { results: [
      { ...row("X-1", "a: path: long text", true, 0), promptIdx: 0 },
      { ...row("X-1", "b: path: long text", false, 1), promptIdx: 1 },
    ] },
  });
  assert.deepEqual(r.prompts, ["a", "b"]);
  assert.deepEqual(r.regressions, ["X-1"]);
});

test("format lists every case and the summary lines", () => {
  const text = format(compare(report));
  assert.match(text, /POL-05\s+PASS\s+FAIL/);
  assert.match(text, /regressions:\s+POL-05/);
});
