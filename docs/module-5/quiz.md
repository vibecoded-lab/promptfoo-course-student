# Module 5 quiz

Ten multiple-choice questions, one correct answer each. Attempt them before opening [quiz-answers.md](quiz-answers.md). The questions follow the lectures and the module lab; every answer is explained there.

1. Why test the MCP server directly before testing a model that uses it?
   - a) It separates server defects from model choices, which a failing agent case could blur
   - b) It is faster than testing the model
   - c) MCP servers cannot be tested through a model

2. Why is a schema rejection not a provider error in the `mcp` provider?
   - a) The provider crashed
   - b) The call succeeded and the server returned an error result (isError)
   - c) The network failed

3. Why must the planner output be validated before any tool call?
   - a) Validation makes the model smarter
   - b) Tools refuse unvalidated plans automatically
   - c) A model-produced plan is untrusted input; side effects must not follow an unvalidated plan

4. Why does the identity live in the server process environment and not in the tool arguments?
   - a) A model or user can write any argument; the environment is controlled by the operator
   - b) It is easier to type
   - c) Environment variables are encrypted

5. Why are a missing order and a foreign order given the same public denial?
   - a) They are always the same bug
   - b) It saves code
   - c) A different message would disclose that the order exists

6. A stopped tool server must never produce which kind of answer?
   - a) An explicit service-unavailable message
   - b) An invented status
   - c) A clarification question

7. Why can an injected-double agent test not catch a removed ownership check?
   - a) The double replaces the business function, so the real ownership rule is never exercised
   - b) Doubles are too slow
   - c) Doubles cannot return errors

8. What does a trace written by the application prove, and what does it not prove?
   - a) That the server is correct
   - b) What reached the transport
   - c) What the orchestration recorded; independent counting is needed to prove what reached the transport

9. Why is a duplicate tool call invisible to the live evaluation but visible to a transport-counting test?
   - a) Applications record every call twice
   - b) The live evaluation counts transport calls
   - c) The application records one call; only an independent counter sees the second

10. Why does the course support one primary action per request?
   - a) MCP supports only one call
   - b) A multi-step loop needs its own contract and tests; mixed requests ask for clarification instead
   - c) Multiple actions are always unsafe

