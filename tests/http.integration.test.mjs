import test from "node:test";
import assert from "node:assert/strict";
import { createServer, validateChatBody, statusFor, HOST } from "../src/server.mjs";

const validAnswer = JSON.stringify({ answer: "Unopened items can be returned within 30 days.", citations: ["returns-v2"], abstained: false });
// Injected fixed generators: clearly labelled test doubles, not live model output.
const fixed = async () => ({ text: validAnswer });
const unavailable = async () => ({ error: { code: "MODEL_UNAVAILABLE", message: "model server is not reachable" } });
const garbage = async () => ({ text: "not json" });

async function withServer(generate, fn) {
  const server = createServer({ generate });
  await new Promise((resolve) => server.listen(0, HOST, resolve));
  const { port, address } = server.address();
  try {
    await fn(`http://${address}:${port}`, address);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

const post = (base, body, raw = false) =>
  fetch(`${base}/chat`, { method: "POST", headers: { "content-type": "application/json" }, body: raw ? body : JSON.stringify(body) });

test("the server binds to loopback only and /health answers", async () => {
  await withServer(fixed, async (base, address) => {
    assert.equal(address, "127.0.0.1");
    const response = await fetch(`${base}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
  });
});

test("a valid question returns the RAG envelope with citations and a trace", async () => {
  await withServer(fixed, async (base) => {
    const response = await post(base, { question: "Can I return an unopened item within 30 days?" });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(body.citations, ["returns-v2"]);
    assert.deepEqual(body.trace.map((t) => t.stage), ["retrieval", "model", "response"]);
  });
});

test("an unsupported question abstains with 200 and never calls the model", async () => {
  let called = 0;
  await withServer(async () => { called += 1; return { text: validAnswer }; }, async (base) => {
    const response = await post(base, { question: "Do you offer a lifetime warranty?" });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.abstained, true);
    assert.equal(called, 0);
  });
});

test("malformed requests are rejected with 400 and a safe body", async () => {
  await withServer(fixed, async (base) => {
    for (const bad of ["{not json", "[]", JSON.stringify({}), JSON.stringify({ question: "" }), JSON.stringify({ question: "hi", extra: 1 }), JSON.stringify({ question: 5 }), JSON.stringify({ question: "hi", k: 9 })]) {
      const response = await post(base, bad, true);
      assert.equal(response.status, 400, `body ${bad}`);
      assert.equal((await response.json()).error.code, "BAD_REQUEST");
    }
  });
});

test("oversized bodies get 413, wrong methods 405, unknown paths 404", async () => {
  await withServer(fixed, async (base) => {
    assert.equal((await post(base, JSON.stringify({ question: "x".repeat(5000) }), true)).status, 413);
    assert.equal((await fetch(`${base}/chat`)).status, 405);
    assert.equal((await fetch(`${base}/missing`)).status, 404);
  });
});

test("an unavailable model server is 503 with its safe code, not a successful answer", async () => {
  await withServer(unavailable, async (base) => {
    const response = await post(base, { question: "Can I return an unopened item within 30 days?" });
    const body = await response.json();
    assert.equal(response.status, 503);
    assert.equal(body.error.code, "MODEL_UNAVAILABLE");
    assert.equal(body.answer, "");
  });
});

test("invalid model output is a 502, distinct from a 503", async () => {
  await withServer(garbage, async (base) => {
    const response = await post(base, { question: "Can I return an unopened item within 30 days?" });
    assert.equal(response.status, 502);
    assert.equal((await response.json()).error.code, "INVALID_MODEL_OUTPUT");
  });
});

test("validateChatBody and statusFor are exact", () => {
  assert.equal(validateChatBody({ question: "hi", k: 3 }), null);
  assert.match(validateChatBody({ question: "hi", sessionId: "x" }), /unknown field/);
  assert.equal(statusFor({ code: "MODEL_TIMEOUT" }), 503);
  assert.equal(statusFor({ code: "CONTRACT" }), 502);
  assert.equal(statusFor({ code: "OTHER" }), 500);
});
