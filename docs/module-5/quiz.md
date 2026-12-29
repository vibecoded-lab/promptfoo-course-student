# Module 5 quiz

1. Why test the MCP server directly before testing a model that uses it?
2. Why is a schema rejection not a provider error in the `mcp` provider?
3. Why must the planner output be validated before any tool call?
4. Why does the identity live in the server process environment and not in the tool arguments?
5. Why are a missing order and a foreign order given the same public denial?
6. A stopped tool server must never produce which kind of answer?
7. Why can an injected-double agent test not catch a removed ownership check?
8. What does a trace written by the application prove, and what does it not prove?
9. Why is a duplicate tool call invisible to the live evaluation but visible to a transport-counting test?
10. Why does the course support one primary action per request?

## Answers
1. It separates server defects from model choices; a failing agent case could otherwise be either.
2. The call succeeded; the server returned an error result (`isError`).
3. A model-produced plan is untrusted input; side effects must not follow an unvalidated plan.
4. A model or user can write any argument; the environment is controlled by the operator.
5. A different message would disclose that the order exists.
6. An invented status.
7. The double replaces the business function, so the real rule is never exercised.
8. It proves what the orchestration recorded; independent counting is needed to prove what reached the transport.
9. The application records one call; only an independent counter sees the second.
10. A multi-step loop needs its own contract and tests; mixed requests clarify instead.
