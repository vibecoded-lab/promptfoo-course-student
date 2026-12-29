# Exercise 5.5

Start from `lecture-5.5-end`.

1. Add a labelled candidate to `tests/agent-trace.test.mjs` whose `trace` shows a `retrieval` stage on an order lookup. Which problem does `checkExecution` report?
2. Add a COMB-04 case with `question: "Where is order ORD-1001 and what is the return policy?"` and route `clarify`. Run it live and record what the planner chose. If it does not clarify, report the actual result; do not change the assertion.
3. Reintroduce the duplicate-call defect from the lecture (`result = (await call(TOOL, args), await call(TOOL, args));`). Which test catches it, and why does the live evaluation not?

Solution: `lecture-5.5-solution`.
