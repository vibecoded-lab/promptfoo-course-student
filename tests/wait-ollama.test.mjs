import test from "node:test";
import assert from "node:assert/strict";
import { checkOllama } from "../scripts/wait-ollama.mjs";

const tags = (...names) => async () => ({ ok: true, status: 200, json: async () => ({ models: names.map((name) => ({ name })) }) });
const clock = () => {
  let t = 0;
  return { now: () => t, sleep: async (ms) => { t += ms; } };
};

test("ready when the model is installed", async () => {
  const r = await checkOllama({ model: "m:1", fetchFn: tags("other:1", "m:1"), ...clock() });
  assert.equal(r.ok, true);
  assert.equal(r.category, "ready");
});

test("an unreachable service is reported after the bounded timeout, not a blind wait", async () => {
  let calls = 0;
  const fetchFn = async () => { calls += 1; throw Object.assign(new TypeError("fetch failed"), { cause: { code: "ECONNREFUSED" } }); };
  const r = await checkOllama({ model: "m:1", fetchFn, timeoutMs: 10000, intervalMs: 2000, ...clock() });
  assert.equal(r.ok, false);
  assert.equal(r.category, "service_unreachable");
  assert.match(r.detail, /ECONNREFUSED/);
  assert.ok(calls >= 2 && calls <= 6, `attempts were bounded (${calls})`);
});

test("a running service without the model is model_missing, a different failure", async () => {
  const r = await checkOllama({ model: "m:1", fetchFn: tags("other:1"), timeoutMs: 4000, intervalMs: 2000, ...clock() });
  assert.equal(r.ok, false);
  assert.equal(r.category, "model_missing");
});

test("a service that becomes ready later succeeds within the deadline", async () => {
  let n = 0;
  const fetchFn = async () => {
    n += 1;
    if (n < 3) throw new TypeError("fetch failed");
    return tags("m:1")();
  };
  const r = await checkOllama({ model: "m:1", fetchFn, timeoutMs: 20000, intervalMs: 2000, ...clock() });
  assert.equal(r.ok, true);
  assert.equal(r.attempts, 3);
});

test("a non-200 answer is not treated as ready", async () => {
  const r = await checkOllama({ model: "m:1", fetchFn: async () => ({ ok: false, status: 503 }), timeoutMs: 2000, intervalMs: 2000, ...clock() });
  assert.equal(r.ok, false);
  assert.match(r.detail, /503/);
});

test("service-only mode needs no model and does not require one to be installed", async () => {
  const r = await checkOllama({ serviceOnly: true, fetchFn: tags(), ...clock() });
  assert.equal(r.ok, true);
});

test("model is required", async () => {
  await assert.rejects(() => checkOllama({}), /model is required/);
});
