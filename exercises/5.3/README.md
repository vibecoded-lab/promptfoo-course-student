# Exercise 5.3

Add a case AGT-05 to `configs/mcp-agent.yaml` for an ambiguous question such as "What is the status of my order, and can I return it?" (two intents, no order ID). Require `action: clarify`, `tool_calls: 0`. Also add an offline test with an injected planner that returns a lookup for a made-up ID and show that it is rejected with zero transport calls. Record whether the live model passed; if it did not, say whether the planner, the validator or execution failed.
