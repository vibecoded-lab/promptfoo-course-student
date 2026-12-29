# Exercise 5.2

Add a test in `tests/mcp.integration.test.mjs` (or a new case MCP-05 in `configs/mcp-direct.yaml`) for a valid but unknown ID (`ORD-9998`) and compare its result with Blair's known `ORD-2002`, both requested as Alex. Also confirm that `ORD-1001` still succeeds, so a server that refuses everything cannot pass.
