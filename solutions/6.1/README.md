# Solution 6.1

Asset: bounded execution. Untrusted input: the proposed plan. Enforcement: `src/agent.mjs` (`runAgent` makes at most one call, and `MAX_TOOL_CALLS` is checked by `checkExecution`). Observation: no second MCP execution, plus a structured stop or error in the trace. Coverage: executed by `tests/agent.test.mjs` "a tool call that exceeds the budget of one never happens: lookup is attempted once even when it fails" and `tests/agent-trace.test.mjs`. A prompt asking the model to stop is not the control.

Note that the SEC IDs in the test are asserted as exactly SEC-01..04 (`deepEqual`); adding SEC-05 means updating that list deliberately.
