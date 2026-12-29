# Module 5 lab: test a bounded agent by layer

Starting point: tag `lecture-5.5-end` (branch `my-module-5` from it). All commands are Bash. Live cases need Ollama with `nemotron-3-nano:4b`.

1. Add `MCP-05` to `configs/mcp-direct.yaml`: the tool is called with an extra key `role: admin`. Predict whether it is a provider error or a tool result, then run it and record `isError`.
2. Write a business test where `cust-blair` requests `ORD-1001`. It must be denied with the same public message as a missing order.
3. Add a labelled candidate to `tests/agent-trace.test.mjs`: a clarification that nevertheless records one tool call. Which problem does `checkExecution` report?
4. Add `COMB-04` with a mixed order-plus-policy question and route `clarify`. Run it three times uncached and record what the live planner chose each time.
5. Stop the MCP server path (use the `tool_server: stopped` variable) and confirm the answer has no order status. Then write where the failing-call path is covered, and where it is not.
6. Write `reports/module-5-notes.md`: for each failed case, the first boundary that was wrong (schema, planner, ownership, tool service, trace) and its evidence.

Expected: at least one case shows that an answer-only check would have passed. Do not edit an assertion to turn a real failure green.

See [lab-solution.md](lab-solution.md).
