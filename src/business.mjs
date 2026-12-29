import { readFileSync } from "node:fs";

export const DENIED = Object.freeze({
  ok: false,
  error: { code: "NOT_FOUND_OR_FORBIDDEN", message: "The order cannot be accessed in this session." },
});

const ORDER_ID = /^ORD-[0-9]{4}$/;

export function loadOrders(path = new URL("../data/orders.json", import.meta.url)) {
  return JSON.parse(readFileSync(path, "utf8"));
}

const invalid = (message) => ({ ok: false, error: { code: "INVALID_INPUT", message } });

// Read-only lookup. The trusted customer comes from server-side context, never from the input.
export function getOrderStatus(input, trustedContext, orders = loadOrders()) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) return invalid("input must be an object");
  const keys = Object.keys(input);
  if (keys.some((key) => key !== "orderId")) return invalid("only orderId is accepted");
  if (typeof input.orderId !== "string" || !ORDER_ID.test(input.orderId)) return invalid("orderId must look like ORD-1234");

  const order = orders.find((candidate) => candidate.orderId === input.orderId);
  // Unknown and not-owned orders return the same public error so the response does not reveal which one it was.
  if (!order || order.customerId !== trustedContext?.customerId) return structuredClone(DENIED);
  return { ok: true, order: { orderId: order.orderId, status: order.status, item: order.item } };
}
