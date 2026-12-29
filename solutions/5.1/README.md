# Solution 5.1

1. `getOrderStatus({orderId: "ORD-2002"}, {customerId: "cust-blair"}, orders)` returns the order with only `orderId`, `status`, `item`.
2. The business tests still pass; `inspect-mcp.mjs` prints `Tool get_order_status not found` and the integration tests fail on the listed name. The function exists, but the protocol name does not match: a registration problem.
3. The "extra customerId" integration test and the schema test fail (`additionalProperties` is no longer false). A model or caller could then claim another customer's identity; ownership must come from the server's trusted context.
