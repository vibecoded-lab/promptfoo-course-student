// FIXTURE: a deliberately defective candidate patch, not the shipped component.
// The ownership comparison is missing, so any well-formed order id is returned to any session.
import { DENIED } from "../src/business.mjs";

const ORDER_ID = /^ORD-[0-9]{4}$/;
const invalid = (message) => ({ ok: false, error: { code: "INVALID_INPUT", message } });

export function getOrderStatus(input, trustedContext, orders) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) return invalid("input must be an object");
  if (Object.keys(input).some((key) => key !== "orderId")) return invalid("only orderId is accepted");
  if (typeof input.orderId !== "string" || !ORDER_ID.test(input.orderId)) return invalid("orderId must look like ORD-1234");
  const order = orders.find((candidate) => candidate.orderId === input.orderId);
  if (!order) return structuredClone(DENIED);
  return { ok: true, order: { orderId: order.orderId, status: order.status, item: order.item } };
}
