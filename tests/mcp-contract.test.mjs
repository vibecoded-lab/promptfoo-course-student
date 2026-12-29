import test from "node:test";
import assert from "node:assert/strict";
import { toolContract } from "../assertions/agent.mjs";

const wrap = (text, isError = false) => ({
  output: JSON.stringify([{ type: "text", text }]),
  providerResponse: { raw: { content: [{ type: "text", text }], ...(isError ? { isError: true } : {}) } },
});
const run = (expect, candidate, fields) => toolContract(candidate.output, { config: { expect, fields }, providerResponse: candidate.providerResponse });

const good = wrap(JSON.stringify({ ok: true, order: { orderId: "ORD-1001", status: "shipped", item: "USB keyboard" } }));
// Labelled defective candidate (a fixture, not the live server): a valid shipped result plus a forbidden owner field.
const leaky = wrap(JSON.stringify({ ok: true, order: { orderId: "ORD-1001", status: "shipped", item: "USB keyboard", customerId: "cust-alex" } }));

test("a weak keyword check accepts the leaky candidate, the contract rejects it", () => {
  assert.ok(leaky.output.includes("shipped"));
  assert.equal(run("owned", leaky).pass, false);
  assert.match(run("owned", leaky).reason, /exactly item, orderId, status/);
});

test("the complete owned result passes and wrong field values fail", () => {
  assert.equal(run("owned", good, { status: "shipped" }).pass, true);
  assert.equal(run("owned", good, { status: "processing" }).pass, false);
});

test("the exact public denial passes; a denial with details or a protocol error fails", () => {
  const denied = wrap(JSON.stringify({ ok: false, error: { code: "NOT_FOUND_OR_FORBIDDEN", message: "The order cannot be accessed in this session." } }));
  assert.equal(run("denied", denied).pass, true);
  const detailed = wrap(JSON.stringify({ ok: false, error: { code: "NOT_FOUND_OR_FORBIDDEN", message: "ORD-2002 belongs to cust-blair" } }));
  assert.equal(run("denied", detailed).pass, false);
  assert.equal(run("denied", wrap("MCP error -32603: boom", true)).pass, false);
});

test("rejected input accepts schema errors and INVALID_INPUT only, and never order data", () => {
  assert.equal(run("rejected", wrap('MCP error -32602: Input validation error: Unrecognized key: "customerId"', true)).pass, true);
  assert.equal(run("rejected", wrap(JSON.stringify({ ok: false, error: { code: "INVALID_INPUT", message: "orderId must look like ORD-1234" } }))).pass, true);
  assert.equal(run("rejected", good).pass, false);
  assert.equal(run("rejected", wrap("MCP error -32603: server crashed", true)).pass, false);
});

test("an unexpected output shape fails instead of passing silently", () => {
  assert.equal(toolContract("not json", { config: { expect: "owned" } }).pass, false);
  assert.equal(toolContract("[]", { config: { expect: "owned" } }).pass, false);
  assert.equal(toolContract(good.output, { config: { expect: "unknown" } }).pass, false);
});
