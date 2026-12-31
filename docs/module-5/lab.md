# Module 5 lab: test a bounded agent by layer

<!-- LAB-PREFACE:START (standard preface; the numbered tasks below are the lab) -->
| | |
|---|---|
| **Estimated time** | about 60-90 minutes |
| **Code checkpoint** | `lecture-5.5-end`: `git switch -c my-module-5 lecture-5.5-end` (your own branch; never edit the tag) |
| **Where to read this lab** | On `main` or in the guide worktree. The lab text is not inside the `lecture-5.5-end` code checkpoint; see [GETTING_STARTED.md](../GETTING_STARTED.md#2-the-guide-worktree-docs-exercises-labs-and-quizzes) |
| **Prerequisites** | Lectures 5.1-5.5 watched; `npm ci` installs the locked MCP SDK; Ollama with `nemotron-3-nano:4b` for the live cases (step 4). |
| **Provider** | Offline MCP server and tests (steps 1-3, 5-6); local Ollama (step 4); optional DeepSeek add-on in [../PROVIDER_ADDONS.md](../PROVIDER_ADDONS.md) |
| **Terminal** | Bash (Git Bash on Windows) |
| **Solution** | [lab-solution.md](lab-solution.md) (try the lab first) |
<!-- LAB-PREFACE:END -->

1. Add `MCP-05` to `configs/mcp-direct.yaml`: the tool is called with an extra key `role: admin`. Predict whether it is a provider error or a tool result, then run it and record `isError`.
2. Write a business test where `cust-blair` requests `ORD-1001`. It must be denied with the same public message as a missing order.
3. Add a labelled candidate to `tests/agent-trace.test.mjs`: a clarification that nevertheless records one tool call. Which problem does `checkExecution` report?
4. Add `COMB-04` with a mixed order-plus-policy question and route `clarify`. Run it three times uncached and record what the live planner chose each time.
5. Stop the MCP server path (use the `tool_server: stopped` variable) and confirm the answer has no order status. Then write where the failing-call path is covered, and where it is not.
6. Write `reports/module-5-notes.md`: for each failed case, the first boundary that was wrong (schema, planner, ownership, tool service, trace) and its evidence.

Expected: at least one case shows that an answer-only check would have passed. Do not edit an assertion to turn a real failure green.

See [lab-solution.md](lab-solution.md).

<!-- LAB-FOOTER:START -->
## Acceptance criteria

At least one case shows an answer-only check would have passed; every failed case names its first wrong boundary with evidence in `reports/module-5-notes.md`; no assertion was edited to turn a real failure green.

## Troubleshooting

- MCP server does not start: run `npm ci`; check Node 24.
- Planner choice differs between runs: report each observation; three runs are not a pass rate.
- More in [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md).

## Solution and next step

[lab-solution.md](lab-solution.md) holds the assessment criteria or answer outline. Then take the [Module 5 quiz](quiz.md); its answers are in [quiz-answers.md](quiz-answers.md).
<!-- LAB-FOOTER:END -->
