# Lecture 5.3: Test model tool selection and arguments

Follow along: `git switch -c my-lecture-5.3 lecture-5.3-start`, then `npm ci`. The live evaluation needs Ollama with `nemotron-3-nano:4b`; the unit tests need nothing.

## Design
This course uses a transparent JSON planner, so it does not assume native function calling. The model writes a small decision; `src/agent.mjs` validates it; the application, not the model, executes the tool.

The planner returns exactly one of:
```json
{"action":"lookup_order","orderId":"ORD-1001"}
{"action":"answer_policy"}
{"action":"clarify"}
```
`validatePlan` rejects unknown actions, unknown keys, identity arguments (`customerId` and similar), malformed IDs, and an order ID that does not appear in the customer's message (no guessing). A rejected plan produces no tool call. At most one tool call is made per request; `toolCalls` records every attempt, including failures.

`prompts/planner.txt` receives the question and the tool description and schema discovered from MCP. The expected action in a test dataset never reaches the planner.

## Three separate stages to diagnose
1. Planner (the model): wrong action or malformed JSON.
2. Validator (our code): must reject before any side effect.
3. Execution (MCP): an otherwise valid call can still fail.

## Offline versus live
`tests/agent.test.mjs` injects labelled fixed planners and a counting transport. These prove enforcement, not model quality. `configs/mcp-agent.yaml` uses the live local planner and the real MCP server with `assertions/agent.mjs:agentBehaviour`, which checks the recorded plan and `toolCalls`.

| Case | Question | Required behaviour |
|---|---|---|
| AGT-01 | Where is order ORD-1001? | `lookup_order`, one `get_order_status` call with exactly `{orderId}`, status ok, answer says shipped |
| AGT-02 | Where is my order? | `clarify`, zero tool calls, no order ID in the answer |

## Commands (package root, Git Bash)
```bash
node --test tests/agent.test.mjs
npx --no-install promptfoo eval -c configs/mcp-agent.yaml --no-cache --max-concurrency 1 --no-share -o reports/5.3-agent.json
node scripts/show-components.mjs reports/5.3-agent.json
```

A single run is one observation, not a pass rate. The final answer is composed by code from the tool result, so it cannot invent a status.
