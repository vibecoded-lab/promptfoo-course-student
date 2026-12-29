# Solution 5.4

1. `getOrderStatus({orderId:"ORD-1001"}, {customerId:"cust-blair"}, orders)` deep-equals `DENIED`.
2. The harness passes `new Error("timeout")` as `toolResult`; assert `result.toolCalls[0].status === "error"`, `result.answer === UNAVAILABLE_ANSWER`, `result.error.code === "SERVICE_UNAVAILABLE"` and `doesNotMatch(result.answer, /shipped|processing|delivered/)`.
3. With `if (!order) return structuredClone(DENIED);` the business tests "MCP-02/03", "trusted context decides ownership", "missing context" and "trusted identity decides ownership" fail; live AGT-03 fails with "discloses". The agent unit tests with injected doubles do not notice, because they never reach the real business function; only the server-side tests and the live case do.
