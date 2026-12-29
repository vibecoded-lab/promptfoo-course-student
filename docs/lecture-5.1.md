# Lecture 5.1: Build an MCP server and discover tools

Follow along: `git switch -c my-lecture-5.1 lecture-5.1-start`, then `npm ci`. No model is needed.

## Requirement
A read-only order-status tool that only returns an order owned by the trusted session customer (`COURSE_CUSTOMER_ID`, default `cust-alex`). The server exposes exactly one tool, `get_order_status`, with an `orderId`-only schema that forbids extra properties. Unknown and not-owned orders return the identical public error `NOT_FOUND_OR_FORBIDDEN`.

## Files
- `data/orders.json`: the two synthetic orders (ORD-1001 for cust-alex, ORD-2002 for cust-blair).
- `src/business.mjs`: `getOrderStatus({orderId}, trustedContext, orders)`; also used by the server.
- `src/mcp-server.mjs`: official SDK (`@modelcontextprotocol/sdk` 1.32.3, `zod` 4.6.7, locked), stdio transport.
- `src/mcp-client.mjs`: connect, list, call, close in `finally`; 10 s timeout, no retry.
- `scripts/inspect-mcp.mjs`, `tests/business.test.mjs`, `tests/mcp.integration.test.mjs`.

## Run
```bash
node --test tests/business.test.mjs
node scripts/inspect-mcp.mjs
npm run test:integration
```

## Staged defect
Change `TOOL_NAME` in `src/mcp-server.mjs` to `get_order`. The JavaScript business function still works, but the real client reports `Tool get_order_status not found`. Restore the name.

## Scope
MCP discovery does not show that a model will choose the tool. That is Lecture 5.3.
