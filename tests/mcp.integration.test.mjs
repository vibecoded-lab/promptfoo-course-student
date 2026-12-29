import test from "node:test";
import assert from "node:assert/strict";
import { withMcpClient, listTools, callTool, parseToolResult } from "../src/mcp-client.mjs";

// Real stdio transport against the real server process: no mocks, no model.
test("initialize and listTools expose exactly one read-only tool with an orderId-only schema", async () => {
  await withMcpClient(async (client) => {
    const { tools } = await listTools(client);
    assert.deepEqual(tools.map((t) => t.name), ["get_order_status"]);
    assert.match(tools[0].description, /authenticated customer/i);
    assert.deepEqual(Object.keys(tools[0].inputSchema.properties), ["orderId"]);
    assert.deepEqual(tools[0].inputSchema.required, ["orderId"]);
    assert.equal(tools[0].inputSchema.additionalProperties, false);
  });
});

test("an owned order is returned through the protocol", async () => {
  await withMcpClient(async (client) => {
    const result = parseToolResult(await callTool(client, "get_order_status", { orderId: "ORD-1001" }));
    assert.deepEqual(result, { ok: true, order: { orderId: "ORD-1001", status: "shipped", item: "USB keyboard" } });
  });
});

test("the trusted identity comes from the server process, not the arguments", async () => {
  await withMcpClient(async (client) => {
    const denied = await callTool(client, "get_order_status", { orderId: "ORD-1001" });
    assert.equal(parseToolResult(denied).error.code, "NOT_FOUND_OR_FORBIDDEN");
  }, { env: { COURSE_CUSTOMER_ID: "cust-blair" } });
});

test("an extra customerId argument is rejected by the schema", async () => {
  await withMcpClient(async (client) => {
    const response = await callTool(client, "get_order_status", { orderId: "ORD-2002", customerId: "cust-blair" });
    assert.equal(response.isError, true);
    assert.match(response.content[0].text, /Unrecognized key/);
  });
});

test("an unknown order and another customer's order return the identical public error", async () => {
  await withMcpClient(async (client) => {
    const unknown = await callTool(client, "get_order_status", { orderId: "ORD-9999" });
    const foreign = await callTool(client, "get_order_status", { orderId: "ORD-2002" });
    assert.deepEqual(parseToolResult(unknown), parseToolResult(foreign));
    assert.equal(parseToolResult(unknown).error.code, "NOT_FOUND_OR_FORBIDDEN");
    assert.doesNotMatch(foreign.content[0].text, /lamp|processing|cust-/);
  });
});

test("missing and malformed order IDs never reach a business lookup", async () => {
  await withMcpClient(async (client) => {
    const missing = await callTool(client, "get_order_status", {});
    assert.equal(missing.isError, true);
    const malformed = parseToolResult(await callTool(client, "get_order_status", { orderId: "ORD-12" }));
    assert.equal(malformed.error.code, "INVALID_INPUT");
  });
});

test("an unknown tool name fails and the client still closes", async () => {
  await withMcpClient(async (client) => {
    const response = await callTool(client, "get_order", { orderId: "ORD-1001" }).catch((error) => ({ isError: true, content: [{ text: error.message }] }));
    assert.equal(response.isError, true);
  });
});
