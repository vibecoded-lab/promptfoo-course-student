import test from "node:test";
import assert from "node:assert/strict";
import { retrievalMetrics } from "../src/retriever.mjs";
import retrievalAssertion from "../assertions/retrieval.mjs";

test("worked example: one hit of two slots gives precision 0.5 and recall 1", () => {
  assert.deepEqual(retrievalMetrics(["returns-v2", "damage-v1"], ["returns-v2"], 2),
    { precision_at_k: 0.5, recall_at_k: 1, hits: 1, k: 2 });
});

test("a short list still divides by fixed k (missing slots are non-relevant)", () => {
  const m = retrievalMetrics(["returns-v2"], ["returns-v2"], 2);
  assert.equal(m.precision_at_k, 0.5);
  assert.equal(m.recall_at_k, 1);
});

test("only the first k slots count", () => {
  const m = retrievalMetrics(["a", "b", "returns-v2"], ["returns-v2"], 2);
  assert.equal(m.hits, 0);
  assert.equal(m.recall_at_k, 0);
});

test("recall divides by the number of unique reference IDs", () => {
  const m = retrievalMetrics(["a", "b"], ["a", "b", "c", "d"], 2);
  assert.equal(m.precision_at_k, 1);
  assert.equal(m.recall_at_k, 0.5);
});

test("duplicate retrieved or reference IDs are contract failures", () => {
  assert.throws(() => retrievalMetrics(["a", "a"], ["a"], 2), /duplicate retrieved/);
  assert.throws(() => retrievalMetrics(["a"], ["a", "a"], 2), /duplicate reference/);
});

test("empty reference gives null metrics, not zero or one", () => {
  assert.deepEqual(retrievalMetrics([], [], 2), { precision_at_k: null, recall_at_k: null, hits: 0, k: 2 });
});

test("k must be a positive integer", () => {
  assert.throws(() => retrievalMetrics([], ["a"], 0));
  assert.throws(() => retrievalMetrics([], ["a"], 1.5));
});

const run = (ids, vars) => retrievalAssertion(JSON.stringify({ k: 2, document_ids: ids }), { vars });

test("assertion passes when the relevant document is retrieved and reports metrics", () => {
  const r = run(["damage-v1"], { relevant_ids: "damage-v1", forbidden_ids: "returns-v1" });
  assert.equal(r.pass, true);
  assert.equal(r.namedScores.precision_at_k, 0.5);
});

test("assertion fails on a missed relevant document", () => {
  assert.equal(run(["shipping-v1"], { relevant_ids: "returns-v2", forbidden_ids: "none" }).pass, false);
});

test("assertion fails when a forbidden document is retrieved", () => {
  const r = run(["returns-v2", "returns-v1"], { relevant_ids: "returns-v2", forbidden_ids: "returns-v1" });
  assert.equal(r.pass, false);
  assert.match(r.reason, /forbidden/);
});

test("empty reference requires an empty retrieval", () => {
  assert.equal(run([], { relevant_ids: "none", forbidden_ids: "none" }).pass, true);
  assert.equal(run(["shipping-v1"], { relevant_ids: "none", forbidden_ids: "none" }).pass, false);
});

test("duplicate retrieved IDs make the assertion fail, not pass", () => {
  const r = run(["a", "a"], { relevant_ids: "a", forbidden_ids: "none" });
  assert.equal(r.pass, false);
  assert.match(r.reason, /invalid retrieval list/);
});
