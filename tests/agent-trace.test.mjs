import test from "node:test";
import assert from "node:assert/strict";
import { checkExecution, executionContract } from "../assertions/agent.mjs";
import { runAgent } from "../src/agent.mjs";
import { createServer, HOST, statusFor } from "../src/server.mjs";

// Labelled fixtures: hand-written candidate envelopes, not live model output.
const step = (stage, status = "ok") => ({ stage, status, duration_ms: 1.5, detail: {} });
const okCall = { name: "get_order_status", arguments: { orderId: "ORD-1001" }, result: { ok: true, order: { orderId: "ORD-1001", item: "USB keyboard", status: "shipped" } }, status: "ok" };
const good = { plan: { action: "lookup_order", orderId: "ORD-1001" }, toolCalls: [okCall], trace: [step("discovery"), step("planner"), step("tool")], answer: "Order ORD-1001 (USB keyboard) is shipped." };

test("a consistent single lookup passes the order route", () => {
  assert.deepEqual(checkExecution(good, "order"), []);
});

test("CANDIDATE: a correct sentence with two tool calls breaks the budget", () => {
  const twice = { ...good, toolCalls: [okCall, okCall], trace: [...good.trace, step("tool")] };
  const problems = checkExecution(twice, "order");
  assert.ok(problems.some((p) => /exceed the budget/.test(p)));
});

test("CANDIDATE: a status claimed without any observed lookup is rejected", () => {
  const invented = { ...good, toolCalls: [], trace: [step("discovery"), step("planner")] };
  const problems = checkExecution(invented, "order");
  assert.ok(problems.some((p) => /without an observed successful lookup/.test(p)));
});

test("CANDIDATE: a trace that disagrees with the recorded calls is rejected", () => {
  const problems = checkExecution({ ...good, trace: [step("discovery"), step("planner")] }, "order");
  assert.ok(problems.some((p) => /trace has 0 tool stage/.test(p)));
});

test("a trace entry without a measured duration is rejected", () => {
  const bad = { ...good, trace: [step("discovery"), { stage: "tool", status: "ok" }] };
  assert.ok(checkExecution(bad, "order").some((p) => /measured duration/.test(p)));
});

test("policy and clarify routes forbid tool calls; a policy answer needs retrieval", () => {
  const policy = { toolCalls: [], trace: [step("planner"), step("retrieval"), step("model"), step("response")], answer: "30 days." };
  assert.deepEqual(checkExecution(policy, "policy"), []);
  assert.ok(checkExecution({ ...policy, trace: [step("planner")] }, "policy").some((p) => /retrieval/.test(p)));
  assert.ok(checkExecution({ toolCalls: [okCall], trace: [step("tool")], answer: "x" }, "clarify").some((p) => /must not call a tool/.test(p)));
  assert.ok(checkExecution(good, "bogus").some((p) => /unknown route/.test(p)));
});

test("the assertion reports an application error instead of passing it", () => {
  const result = executionContract(JSON.stringify({ error: { code: "INVALID_PLAN", message: "x" }, toolCalls: [], trace: [] }), { config: { route: "order" } });
  assert.equal(result.pass, false);
});

test("real orchestration records at most one call and a trace that passes its own contract", async () => {
  let calls = 0;
  const generate = async () => ({ text: JSON.stringify({ action: "lookup_order", orderId: "ORD-1001" }) });
  const result = await runAgent("Where is order ORD-1001?", {
    generate,
    getToolInfo: async () => ({ name: "get_order_status", description: "d", inputSchema: {} }),
    callToolFn: async () => { calls += 1; return okCall.result; },
  });
  assert.equal(calls, 1);
  assert.deepEqual(checkExecution(result, "order"), []);
});

test("a mixed request is clarified, not turned into a loop", async () => {
  let calls = 0;
  const generate = async () => ({ text: JSON.stringify({ action: "clarify" }) });
  const result = await runAgent("Where is ORD-1001 and what is the return policy?", {
    generate,
    getToolInfo: async () => ({ name: "get_order_status", description: "d", inputSchema: {} }),
    callToolFn: async () => { calls += 1; return okCall.result; },
  });
  assert.equal(calls, 0);
  assert.deepEqual(checkExecution(result, "clarify"), []);
});

test("/agent runs the injected agent and maps its errors to safe statuses", async () => {
  let seen;
  const agent = async (question) => { seen = question; return { ...good }; };
  const server = createServer({ agent });
  await new Promise((resolve) => server.listen(0, HOST, resolve));
  const { port } = server.address();
  try {
    const response = await fetch(`http://${HOST}:${port}/agent`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: " Where is order ORD-1001? " }) });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).toolCalls.length, 1);
    assert.equal(seen, "Where is order ORD-1001?");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
  assert.equal(statusFor({ code: "SERVICE_UNAVAILABLE" }), 503);
  assert.equal(statusFor({ code: "INVALID_PLAN" }), 502);
});
