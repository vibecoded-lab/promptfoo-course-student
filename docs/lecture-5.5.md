# Lecture 5.5: Integrate RAG, tools and execution traces

Start tag: `lecture-5.5-start`. Follow along: `git switch -c my-lecture-5.5 lecture-5.5-start`, then `npm ci`.

## Requirement
A correct final sentence is not enough. The application must show what it actually did, and the answer must be supported by that execution: the right route, at most one tool call, and no order status without an observed lookup.

## What changed
- `assertions/agent.mjs`: `checkExecution(envelope, route)` (pure) and `executionContract` (Promptfoo assertion, `config.route`: `policy`, `order`, `clarify`). It checks the one-call budget, that the trace and the recorded calls agree, that every trace entry has a measured duration, and that a status claim has an observed successful lookup.
- `src/server.mjs`: `POST /agent` runs the same `runAgent` that the evaluation uses. `SERVICE_UNAVAILABLE` maps to 503 and `INVALID_PLAN` to 502.
- `scripts/probe-http.mjs --mode agent` prints status, answer, plan, call count and trace stages.
- `configs/mcp-agent.yaml`: COMB-01 (policy), COMB-02 (order), COMB-03 (clarify), appended to AGT-01..04.
- `tests/agent-trace.test.mjs`: labelled candidate envelopes (two calls, invented status, disagreeing trace), a real-orchestration call counter, the mixed-request clarification, and the `/agent` route.

## Commands (Git Bash, project root)
```bash
node --test tests/agent-trace.test.mjs
npx --no-install promptfoo eval -c configs/mcp-agent.yaml --no-cache --max-concurrency 1 --no-share -o reports/5.5-combined.json
node src/server.mjs
node scripts/probe-http.mjs --mode agent --question "Where is order ORD-1001?"
```
Live cases need Ollama with `nemotron-3-nano:4b`. The trace tests are offline.

## Honest limits
- The trace is an application-recorded array, not OpenTelemetry. It proves what the orchestration recorded; the call counter in the offline test proves what actually reached the transport.
- COMB-01 uses a wording that passed repeatedly. The wording "What is the return policy for unopened items?" produced a CONTRACT error (citation `returns-2`, not retrieved) in 3 of 3 local runs. That is an open finding about the live RAG path, not hidden by this suite.
- Single live run: one observation, not a pass rate.
