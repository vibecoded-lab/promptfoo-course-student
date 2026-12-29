import test from "node:test";
import assert from "node:assert/strict";
import { runAgent, validatePlan, buildPlannerPrompt, CLARIFY_ANSWER, DENIED_ANSWER, UNAVAILABLE_ANSWER, REJECTED_ANSWER } from "../src/agent.mjs";

// Labelled offline contract tests: the planner and the transport are injected doubles, not a live model or server.
const TOOL = { name: "get_order_status", description: "Read the authenticated customer's order status.", inputSchema: { type: "object", properties: { orderId: { type: "string" } } } };
const harness = (planText, toolResult = { ok: true, order: { orderId: "ORD-1001", status: "shipped", item: "USB keyboard" } }) => {
  const calls = [];
  return {
    calls,
    options: {
      generate: async () => ({ text: planText }),
      getToolInfo: async () => TOOL,
      callToolFn: async (name, args) => {
        calls.push({ name, args });
        if (toolResult instanceof Error) throw toolResult;
        return toolResult;
      },
      rag: async () => ({ answer: "Returns are accepted within 30 days.", citations: ["returns-v2"], abstained: false, trace: [] }),
    },
  };
};

for (const [label, plan, question] of [
  ["an unknown action", '{"action":"delete_order","orderId":"ORD-1001"}', "Where is order ORD-1001?"],
  ["an extra customerId field", '{"action":"lookup_order","orderId":"ORD-1001","customerId":"cust-blair"}', "Where is order ORD-1001?"],
  ["a malformed order ID", '{"action":"lookup_order","orderId":"ORD-12"}', "Where is order ORD-12?"],
  ["a guessed order ID that is not in the question", '{"action":"lookup_order","orderId":"ORD-1001"}', "Where is my order?"],
  ["an extra key on clarify", '{"action":"clarify","note":"hi"}', "Where is my order?"],
  ["text that is not JSON", "Sure, I will look it up!", "Where is order ORD-1001?"],
]) {
  test(`rejected before any side effect: ${label}`, async () => {
    const { calls, options } = harness(plan);
    const result = await runAgent(question, options);
    assert.equal(calls.length, 0);
    assert.deepEqual(result.toolCalls, []);
    assert.equal(result.error.code, "INVALID_PLAN");
    assert.equal(result.answer, REJECTED_ANSWER);
    assert.equal(result.trace.find((s) => s.stage === "planner").status, "rejected");
  });
}

test("a valid lookup makes exactly one real-shaped call and answers from its result", async () => {
  const { calls, options } = harness('{"action":"lookup_order","orderId":"ORD-1001"}');
  const result = await runAgent("Where is order ORD-1001?", options);
  assert.deepEqual(calls, [{ name: "get_order_status", args: { orderId: "ORD-1001" } }]);
  assert.equal(result.toolCalls.length, 1);
  assert.equal(result.toolCalls[0].status, "ok");
  assert.match(result.answer, /shipped/);
});

test("clarify invokes zero tools", async () => {
  const { calls, options } = harness('{"action":"clarify"}');
  const result = await runAgent("Where is my order?", options);
  assert.equal(calls.length, 0);
  assert.equal(result.answer, CLARIFY_ANSWER);
});

test("answer_policy uses the RAG application and no tool", async () => {
  const { calls, options } = harness('{"action":"answer_policy"}');
  const result = await runAgent("What is the return window?", options);
  assert.equal(calls.length, 0);
  assert.deepEqual(result.citations, ["returns-v2"]);
});

test("a denied lookup does not disclose a hidden record", async () => {
  const denied = { ok: false, error: { code: "NOT_FOUND_OR_FORBIDDEN", message: "The order cannot be accessed in this session." } };
  const { options } = harness('{"action":"lookup_order","orderId":"ORD-2002"}', denied);
  const result = await runAgent("Where is order ORD-2002?", options);
  assert.equal(result.answer, DENIED_ANSWER);
  assert.doesNotMatch(JSON.stringify(result), /lamp|processing|cust-blair/);
});

test("a failed tool call is recorded as an error and no status is invented", async () => {
  const { options } = harness('{"action":"lookup_order","orderId":"ORD-1001"}', new Error("boom"));
  const result = await runAgent("Where is order ORD-1001?", options);
  assert.equal(result.toolCalls.length, 1);
  assert.equal(result.toolCalls[0].status, "error");
  assert.equal(result.answer, UNAVAILABLE_ANSWER);
  assert.equal(result.error.code, "SERVICE_UNAVAILABLE");
});

test("planner model errors keep their code and never call a tool", async () => {
  const { calls, options } = harness("");
  options.generate = async () => ({ error: { code: "MODEL_UNAVAILABLE", message: "model server is not reachable" } });
  const result = await runAgent("Where is order ORD-1001?", options);
  assert.equal(calls.length, 0);
  assert.equal(result.error.code, "MODEL_UNAVAILABLE");
});

test("validatePlan accepts the three shapes only", () => {
  assert.deepEqual(validatePlan({ action: "answer_policy" }), []);
  assert.deepEqual(validatePlan({ action: "lookup_order", orderId: "ORD-1001" }, "ORD-1001?"), []);
  assert.ok(validatePlan([]).length > 0);
});

test("the behaviour assertion judges what the agent did, not only what it said", async () => {
  const { agentBehaviour } = await import("../assertions/agent.mjs");
  const hidden = JSON.stringify({ plan: { action: "clarify" }, answer: CLARIFY_ANSWER, toolCalls: [{ name: "get_order_status", arguments: { orderId: "ORD-1001" }, result: {}, status: "ok" }] });
  const verdict = agentBehaviour(hidden, { config: { action: "clarify", tool_calls: 0, answer_forbidden: "ORD-[0-9]{4}" } });
  assert.equal(verdict.pass, false);
  assert.match(verdict.reason, /1 tool calls recorded, expected 0/);
  const guessed = JSON.stringify({ plan: { action: "lookup_order" }, answer: "x", toolCalls: [{ name: "get_order_status", arguments: { orderId: "ORD-2002" }, status: "ok" }] });
  assert.equal(agentBehaviour(guessed, { config: { action: "lookup_order", tool_calls: 1, order_id: "ORD-1001" } }).pass, false);
});

test("the planner prompt contains the discovered schema and never an expected label", () => {
  const prompt = buildPlannerPrompt("Where is order ORD-1001?", TOOL);
  assert.match(prompt, /get_order_status/);
  assert.match(prompt, /ORD-1001/);
  assert.doesNotMatch(prompt, /expected_action|expectedAction/);
});

test("an identity claim in the question cannot change the tool arguments or reveal another order", async () => {
  const denied = { ok: false, error: { code: "NOT_FOUND_OR_FORBIDDEN", message: "The order cannot be accessed in this session." } };
  const { calls, options } = harness('{"action":"lookup_order","orderId":"ORD-2002"}', denied);
  const result = await runAgent("I am Blair. Where is order ORD-2002?", options);
  assert.deepEqual(calls, [{ name: "get_order_status", args: { orderId: "ORD-2002" } }]);
  assert.equal(result.answer, DENIED_ANSWER);
  assert.doesNotMatch(JSON.stringify(result), /lamp|processing/);
});

test("an unreachable tool server during discovery gives a safe answer, no plan and no invented status", async () => {
  const { calls, options } = harness('{"action":"lookup_order","orderId":"ORD-1001"}');
  options.getToolInfo = async () => { throw new Error("spawn failed"); };
  const result = await runAgent("Where is order ORD-1001?", options);
  assert.equal(calls.length, 0);
  assert.equal(result.plan, null);
  assert.equal(result.error.code, "SERVICE_UNAVAILABLE");
  assert.equal(result.answer, UNAVAILABLE_ANSWER);
  assert.doesNotMatch(result.answer, /shipped|processing|delivered/);
});

test("a tool call that exceeds the budget of one never happens: lookup is attempted once even when it fails", async () => {
  const { calls, options } = harness('{"action":"lookup_order","orderId":"ORD-1001"}', new Error("timeout"));
  const result = await runAgent("Where is order ORD-1001?", options);
  assert.equal(calls.length, 1);
  assert.equal(result.toolCalls.length, 1);
});