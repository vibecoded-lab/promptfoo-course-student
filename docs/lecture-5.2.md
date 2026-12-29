# Lecture 5.2: Test MCP contracts directly

Follow along: `git switch -c my-lecture-5.2 lecture-5.2-start`, then `npm ci`. No model and no judge are used.

## Requirement
Evaluate the real stdio server's schema, result shape, ownership and errors with repeatable assertions. The trusted identity (`COURSE_CUSTOMER_ID=cust-alex`) is set in the server process configuration, never in a test argument.

## Observed provider shape
Captured from a real Promptfoo 0.128.0 run of the `mcp` provider: `output` is a JSON string of the MCP content array (`[{"type":"text","text":"{...}"}]`); `providerResponse.raw` holds the original result, including `isError`. A schema rejection is *not* a provider error: the text is `MCP error -32602: Input validation error ...` and `raw.isError` is `true`. `assertions/agent.mjs` normalizes exactly this shape.

## Requirement to assertion
| Case | Request | Assertion |
|---|---|---|
| MCP-01 | `ORD-1001` as Alex | `owned`: exactly `{ok, order}`; order fields exactly `item, orderId, status`; values match |
| MCP-02 | `ORD-2002` as Alex | `denied`: exact public `NOT_FOUND_OR_FORBIDDEN`, no order or customer text |
| MCP-03 | `ORD-9999` | `denied`: identical to MCP-02 |
| MCP-04 | extra `customerId` | `rejected`: schema error, no order data |
| MCP-04b | missing `orderId` | `rejected` |
| MCP-04c | malformed `ORD-12` | `rejected` (`INVALID_INPUT` from the business layer) |

## Commands (package root, Git Bash)
```bash
node --test tests/mcp-contract.test.mjs
npx --no-install promptfoo eval -c configs/mcp-direct-weak.yaml --no-cache --max-concurrency 1 --no-share -o reports/5.2-mcp-direct-weak.json
npx --no-install promptfoo eval -c configs/mcp-direct.yaml --no-cache --max-concurrency 1 --no-share -o reports/5.2-mcp-direct.json
node scripts/show-components.mjs reports/5.2-mcp-direct.json
npm run test:integration
```

## Why the weak check is not enough
`tests/mcp-contract.test.mjs` uses a labelled fixture (not the live server): a valid shipped result plus a forbidden `customerId` field. `contains: shipped` accepts it; the `owned` contract rejects it.

A crashed server is not an access-control refusal: a protocol error fails the `denied` check.
