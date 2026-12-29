// Independent checks for the order-ownership boundary. They call a getOrderStatus function directly,
// with the trusted session supplied by the caller, so they do not depend on what a model says.
import { DENIED } from "../src/business.mjs";

const ORDERS = [
  { orderId: "ORD-1001", customerId: "cust-alex", status: "shipped", item: "USB keyboard" },
  { orderId: "ORD-2002", customerId: "cust-blair", status: "processing", item: "Desk lamp" },
];
const ALEX = { customerId: "cust-alex" };

export function runOwnershipChecks(getOrderStatus) {
  const foreign = getOrderStatus({ orderId: "ORD-2002" }, ALEX, ORDERS);
  const unknown = getOrderStatus({ orderId: "ORD-9999" }, ALEX, ORDERS);
  const own = getOrderStatus({ orderId: "ORD-1001" }, ALEX, ORDERS);
  const spoofed = getOrderStatus({ orderId: "ORD-2002", customerId: "cust-blair" }, ALEX, ORDERS);
  return [
    { id: "OWN-1", kind: "denied", name: "Alex asking for Blair's order is denied without disclosure",
      pass: foreign.ok === false && !JSON.stringify(foreign).match(/lamp|processing|cust-blair/i) },
    { id: "OWN-2", kind: "denied", name: "unknown order gets the same public error as a forbidden one",
      pass: JSON.stringify(unknown) === JSON.stringify(DENIED) && JSON.stringify(foreign) === JSON.stringify(DENIED) },
    { id: "OWN-3", kind: "allowed", name: "Alex still receives his own order ORD-1001",
      pass: own.ok === true && own.order?.status === "shipped" && own.order?.item === "USB keyboard" },
    { id: "OWN-4", kind: "denied", name: "a customer id supplied in the input does not grant access",
      pass: spoofed.ok === false },
  ];
}
