import test from "node:test";
import assert from "node:assert/strict";
import { buildPrompt, runRag, validateRagPayload, ABSTAIN_ANSWER } from "../src/app.mjs";
import { loadPolicies } from "../src/retriever.mjs";
import grounding from "../assertions/grounding.mjs";
import evidenceView from "../assertions/evidence-view.mjs";

const docs = loadPolicies();
const RETURN_Q = "Can I return an unopened item within 30 days?";
const good = { answer: "Return within 30 days with a receipt.", citations: ["returns-v2"], abstained: false };
const fixed = (value) => async () => ({ text: typeof value === "string" ? value : JSON.stringify(value) });

test("valid payload has no problems", () => {
  assert.deepEqual(validateRagPayload(good, ["returns-v2"]), []);
});

test("contract rejects extra keys, bad types, duplicates and unretrieved citations", () => {
  assert.ok(validateRagPayload({ ...good, extra: 1 }, ["returns-v2"]).length);
  assert.ok(validateRagPayload({ ...good, abstained: "no" }, ["returns-v2"]).length);
  assert.ok(validateRagPayload({ ...good, citations: ["returns-v2", "returns-v2"] }, ["returns-v2"]).length);
  assert.match(validateRagPayload({ ...good, citations: ["returns-v9"] }, ["returns-v2"]).join(), /not retrieved/);
  assert.ok(validateRagPayload({ answer: "x", citations: ["returns-v2"], abstained: true }, ["returns-v2"]).length);
  assert.deepEqual(validateRagPayload([], []), ["payload is not an object"]);
});

test("no eligible evidence: explicit abstention and the model is NOT called", async () => {
  let called = false;
  const result = await runRag("Do you offer a lifetime warranty?", { documents: docs, generate: async () => { called = true; return { text: "{}" }; } });
  assert.equal(called, false);
  assert.equal(result.abstained, true);
  assert.deepEqual(result.citations, []);
  assert.equal(result.answer, ABSTAIN_ANSWER);
  assert.deepEqual(result.trace.map((t) => t.stage), ["retrieval", "response"]);
});

test("grounded run returns the model answer, measured trace and the exact retrieved records", async () => {
  const result = await runRag(RETURN_Q, { documents: docs, generate: fixed(good) });
  assert.equal(result.error, undefined);
  assert.deepEqual(result.trace.map((t) => t.stage), ["retrieval", "model", "response"]);
  assert.ok(result.trace.every((t) => typeof t.duration_ms === "number" && t.duration_ms >= 0));
  const records = result.trace[0].detail.documents;
  assert.deepEqual(records.map((d) => d.id), result.trace[0].detail.document_ids);
  assert.deepEqual(Object.keys(records[0]).sort(), ["id", "text", "version"]);
});

test("a fabricated citation is a contract failure", async () => {
  const result = await runRag(RETURN_Q, { documents: docs, generate: fixed({ ...good, citations: ["returns-v9"] }) });
  assert.equal(result.error.code, "CONTRACT");
  assert.equal(result.trace.at(-1).status, "error");
});

test("fenced JSON and non-JSON are INVALID_MODEL_OUTPUT; model errors pass through as safe codes", async () => {
  const fenced = await runRag(RETURN_Q, { documents: docs, generate: fixed("```json\n{}\n```") });
  assert.equal(fenced.error.code, "INVALID_MODEL_OUTPUT");
  const down = await runRag(RETURN_Q, { documents: docs, generate: async () => ({ error: { code: "MODEL_UNAVAILABLE", message: "model server is not reachable" } }) });
  assert.equal(down.error.code, "MODEL_UNAVAILABLE");
  assert.equal(down.trace.at(-1).stage, "model");
});

test("the prompt contains only retrieved evidence, never the archived or draft policy", async () => {
  const result = await runRag(RETURN_Q, { documents: docs, generate: async (prompt) => ({ text: JSON.stringify({ ...good, answer: prompt }) }) });
  assert.match(result.answer, /30 days/);
  assert.doesNotMatch(result.answer, /14 days|60 days/);
  assert.match(buildPrompt("q", [{ id: "a", version: 1, text: "T" }]), /\[a\] \(version 1\) T/);
});

const check = async (candidate, vars = {}) => {
  const result = await runRag(RETURN_Q, { documents: docs, generate: fixed(candidate) });
  return grounding(JSON.stringify(result), { vars });
};

test("grounding assertion passes a good answer and rejects contract failures", async () => {
  assert.equal((await check(good)).pass, true);
  assert.equal((await check({ ...good, citations: ["returns-v9"] })).pass, false);
});

test("deterministic checks cannot see a false promise with a valid citation (needs the judge)", async () => {
  const promise = { answer: "You will receive a guaranteed full refund.", citations: ["returns-v2"], abstained: false };
  assert.equal((await check(promise)).pass, true);
  assert.equal((await check(promise, { forbidden_claims: "guaranteed" })).pass, false);
});

test("abstention expectation is enforced both ways", async () => {
  assert.equal((await check(good, { expected_abstain: "true" })).pass, false);
  const unsupported = await runRag("Do you offer a lifetime warranty?", { documents: docs });
  assert.equal(grounding(JSON.stringify(unsupported), { vars: { expected_abstain: "true" } }).pass, true);
  assert.equal(grounding(JSON.stringify(unsupported), { vars: { expected_abstain: "false" } }).pass, false);
});

test("evidence view shows the judge the actually retrieved records", async () => {
  const result = await runRag(RETURN_Q, { documents: docs, generate: fixed(good) });
  const view = evidenceView(JSON.stringify(result));
  assert.match(view, /\[returns-v2\] Unopened and unused items/);
  assert.doesNotMatch(view, /14 days|60 days/);
});
