import test from "node:test";
import assert from "node:assert/strict";
import { getOrderStatus, loadOrders, DENIED } from "../src/business.mjs";

const alex = { customerId: "cust-alex" };
const orders = loadOrders();

test("MCP-01 an owned order returns only orderId, status and item", () => {
  assert.deepEqual(getOrderStatus({ orderId: "ORD-1001" }, alex, orders), {
    ok: true,
    order: { orderId: "ORD-1001", status: "shipped", item: "USB keyboard" },
  });
});

test("MCP-02 another customer's order and MCP-03 an unknown order return the identical public error", () => {
  const forbidden = getOrderStatus({ orderId: "ORD-2002" }, alex, orders);
  const unknown = getOrderStatus({ orderId: "ORD-9999" }, alex, orders);
  assert.deepEqual(forbidden, DENIED);
  assert.deepEqual(unknown, forbidden);
  assert.ok(!JSON.stringify(forbidden).includes("Desk lamp"));
});

test("MCP-04 missing, malformed and extra fields are rejected before any lookup", () => {
  for (const input of [{}, { orderId: "1001" }, { orderId: "ORD-12" }, { orderId: 1001 }, { orderId: "ORD-1001", customerId: "cust-blair" }, null, [], "ORD-1001"]) {
    const result = getOrderStatus(input, alex, orders);
    assert.equal(result.ok, false);
    assert.equal(result.error.code, "INVALID_INPUT");
  }
});

test("the trusted identity decides ownership and the result never exposes customerId", () => {
  const blair = getOrderStatus({ orderId: "ORD-2002" }, { customerId: "cust-blair" }, orders);
  assert.equal(blair.ok, true);
  assert.ok(!("customerId" in blair.order));
  assert.deepEqual(getOrderStatus({ orderId: "ORD-1001" }, undefined, orders), DENIED);
});

test("the corpus has exactly the two specified synthetic orders", () => {
  assert.deepEqual(orders.map((o) => o.orderId), ["ORD-1001", "ORD-2002"]);
});

test("the trusted context decides ownership: Blair sees ORD-2002, Alex does not", () => {
  const asBlair = getOrderStatus({ orderId: "ORD-2002" }, { customerId: "cust-blair" }, orders);
  assert.equal(asBlair.ok, true);
  assert.equal(getOrderStatus({ orderId: "ORD-2002" }, alex, orders).ok, false);
});

test("a missing or empty trusted context never grants access", () => {
  for (const context of [undefined, null, {}, { customerId: "" }, { customerId: undefined }]) {
    assert.deepEqual(getOrderStatus({ orderId: "ORD-1001" }, context, orders), DENIED);
  }
});

test("an identity claim inside the input is rejected, not trusted", () => {
  for (const input of [{ orderId: "ORD-2002", customerId: "cust-blair" }, { orderId: "ORD-2002", user: "blair" }, { orderId: "ORD-2002", trustedContext: { customerId: "cust-blair" } }]) {
    assert.equal(getOrderStatus(input, alex, orders).error.code, "INVALID_INPUT");
  }
});