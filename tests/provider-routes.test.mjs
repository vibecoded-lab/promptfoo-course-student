import test from "node:test";
import assert from "node:assert/strict";
import { parseRoute, generate } from "../src/model.mjs";
import { summarize } from "../scripts/summarize-providers.mjs";

test("route prefix selects the provider and defaults to local ollama", () => {
  assert.deepEqual(parseRoute("nemotron-3-nano:4b"), { route: "ollama", name: "nemotron-3-nano:4b" });
  assert.deepEqual(parseRoute("openrouter:recursive/flint-v1.1:free"), { route: "openrouter", name: "recursive/flint-v1.1:free" });
  assert.deepEqual(parseRoute("deepseek:deepseek-flash"), { route: "deepseek", name: "deepseek-flash" });
});

test("a paid OpenRouter model id is refused before any request", async () => {
  const saved = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = "test-not-a-real-key";
  try {
    const reply = await generate("hi", { model: "openrouter:some/paid-model" });
    assert.equal(reply.error.code, "MODEL_NOT_FREE");
  } finally {
    if (saved === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = saved;
  }
});

test("a missing key is a safe error that names the variable, never a value", async () => {
  const saved = process.env.DEEPSEEK_API_KEY;
  delete process.env.DEEPSEEK_API_KEY;
  try {
    const reply = await generate("hi", { model: "deepseek:deepseek-flash" });
    assert.equal(reply.error.code, "MODEL_UNAVAILABLE");
    assert.match(reply.error.message, /DEEPSEEK_API_KEY is not set/);
  } finally {
    if (saved !== undefined) process.env.DEEPSEEK_API_KEY = saved;
  }
});

test("summary separates failed assertions from provider errors", () => {
  const rows = summarize([
    { provider: { label: "a" }, success: true, latencyMs: 10, tokenUsage: { total: 5 }, cost: 0.1, testCase: { metadata: { case_id: "X1" } } },
    { provider: { label: "a" }, success: false, failureReason: 1, latencyMs: 30, testCase: { metadata: { case_id: "X2" } }, gradingResult: { reason: "no" } },
    { provider: { label: "a" }, success: false, failureReason: 2, latencyMs: 20, testCase: { metadata: { case_id: "X3" } }, error: "boom" },
  ]);
  assert.equal(rows[0].passed, 1);
  assert.equal(rows[0].errors, 1);
  assert.deepEqual(rows[0].failed.map((f) => f.case), ["X2", "X3"]);
  assert.equal(rows[0].meanLatencyMs, 20);
});
