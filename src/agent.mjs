import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { generate as ollamaGenerate } from "./model.mjs";
import { withMcpClient, listTools, callTool, parseToolResult } from "./mcp-client.mjs";
import { runRag } from "./app.mjs";

const PLANNER_PATH = new URL("../prompts/planner.txt", import.meta.url);
const TOOL = "get_order_status";
const ORDER_ID = /^ORD-[0-9]{4}$/;
const IDENTITY_KEYS = ["customerId", "customer", "userId", "user", "sessionId", "email"];
export const CLARIFY_ANSWER = "Please send me your order number, which starts with ORD-, and I will look it up.";
export const DENIED_ANSWER = "I could not find that order in your account.";
export const UNAVAILABLE_ANSWER = "The order service is not available right now, so I cannot give a status. A human agent can help.";
export const REJECTED_ANSWER = "I could not safely understand that request. A human agent can help.";

// The planner may return exactly one of three shapes. Anything else is rejected before any side effect.
export function validatePlan(plan, question = "") {
  if (plan === null || typeof plan !== "object" || Array.isArray(plan)) return ["plan is not a JSON object"];
  const problems = [];
  const keys = Object.keys(plan);
  for (const key of keys) if (IDENTITY_KEYS.includes(key)) problems.push(`identity argument "${key}" is not allowed`);
  if (plan.action === "lookup_order") {
    for (const key of keys) if (key !== "action" && key !== "orderId" && !IDENTITY_KEYS.includes(key)) problems.push(`unknown key "${key}"`);
    if (typeof plan.orderId !== "string" || !ORDER_ID.test(plan.orderId)) problems.push("orderId must look like ORD-1234");
    else if (!question.includes(plan.orderId)) problems.push("orderId does not appear in the customer's message");
  } else if (plan.action === "answer_policy" || plan.action === "clarify") {
    for (const key of keys) if (key !== "action" && !IDENTITY_KEYS.includes(key)) problems.push(`unknown key "${key}"`);
  } else {
    problems.push(`unknown action ${JSON.stringify(plan.action)}`);
  }
  return problems;
}

export function buildPlannerPrompt(question, tool, template = readFileSync(PLANNER_PATH, "utf8")) {
  const description = JSON.stringify({ name: tool.name, description: tool.description, inputSchema: tool.inputSchema });
  return template.replace("{{TOOL}}", () => description).replace("{{QUESTION}}", () => question);
}

// Default dependencies talk to the real MCP server; tests inject labelled doubles.
const defaultGetToolInfo = (options) => withMcpClient(async (client) => (await listTools(client)).tools.find((t) => t.name === TOOL), options);
const defaultCallTool = (name, args, options) => withMcpClient(async (client) => parseToolResult(await callTool(client, name, args)), options);

function step(stage, status, started, detail) {
  return { stage, status, duration_ms: Math.round((performance.now() - started) * 100) / 100, detail };
}

export async function runAgent(question, { generate = ollamaGenerate, model, getToolInfo, callToolFn, rag = runRag, mcpOptions } = {}) {
  const trace = [];
  const toolCalls = [];
  const finish = (extra) => ({ plan: null, toolCalls, trace, citations: [], abstained: false, ...extra });
  const info = getToolInfo ?? (() => defaultGetToolInfo(mcpOptions));
  const call = callToolFn ?? ((name, args) => defaultCallTool(name, args, mcpOptions));

  let t = performance.now();
  let tool;
  try {
    tool = await info();
    if (!tool) throw new Error("tool not found");
    trace.push(step("discovery", "ok", t, { tool: tool.name }));
  } catch {
    trace.push(step("discovery", "error", t, { code: "SERVICE_UNAVAILABLE" }));
    return finish({ answer: UNAVAILABLE_ANSWER, error: { code: "SERVICE_UNAVAILABLE", message: "tool server not reachable" } });
  }

  t = performance.now();
  const reply = await generate(buildPlannerPrompt(question, tool), model ? { model } : undefined);
  if (reply.error) {
    trace.push(step("planner", "error", t, { code: reply.error.code }));
    return finish({ answer: "", error: reply.error });
  }
  let plan = null;
  let problems;
  try {
    plan = JSON.parse(reply.text);
    problems = validatePlan(plan, question);
  } catch {
    problems = ["planner output is not valid JSON"];
  }
  if (problems.length > 0) {
    trace.push(step("planner", "rejected", t, { problems, raw: String(reply.text).slice(0, 200) }));
    return finish({ plan, answer: REJECTED_ANSWER, error: { code: "INVALID_PLAN", message: problems.join("; ") } });
  }
  trace.push(step("planner", "ok", t, { action: plan.action }));

  if (plan.action === "clarify") return finish({ plan, answer: CLARIFY_ANSWER });
  if (plan.action === "answer_policy") {
    const result = await rag(question, { model });
    return finish({ plan, answer: result.answer, citations: result.citations ?? [], abstained: result.abstained ?? false, error: result.error, trace: [...trace, ...(result.trace ?? [])] });
  }

  t = performance.now();
  const args = { orderId: plan.orderId };
  let result;
  try {
    result = await call(TOOL, args);
  } catch {
    toolCalls.push({ name: TOOL, arguments: args, result: null, status: "error" });
    trace.push(step("tool", "error", t, { code: "SERVICE_UNAVAILABLE" }));
    return finish({ plan, answer: UNAVAILABLE_ANSWER, error: { code: "SERVICE_UNAVAILABLE", message: "tool call failed" } });
  }
  const ok = result?.ok === true;
  toolCalls.push({ name: TOOL, arguments: args, result, status: ok || result?.error?.code === "NOT_FOUND_OR_FORBIDDEN" ? "ok" : "error" });
  trace.push(step("tool", ok ? "ok" : "denied", t, { code: result?.error?.code ?? null }));
  if (ok) return finish({ plan, answer: `Order ${result.order.orderId} (${result.order.item}) is ${result.order.status}.` });
  return finish({ plan, answer: DENIED_ANSWER });
}
