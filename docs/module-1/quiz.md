# Module 1 quiz

Ten questions. Answers and explanations follow, so try the questions first.

1. Your weak check is `contains: return` and the answer says "You can return an item within 14 days." The policy says 30 days. What does the test report, and why?
   - a) FAIL, because 14 is not 30
   - b) PASS, because the answer contains the word the check looks for
   - c) ERROR, because the answer is wrong

2. Which statement about `temperature: 0` is correct?
   - a) It guarantees identical output on every run
   - b) It reduces one source of variation but does not guarantee identical output
   - c) It makes assertions unnecessary

3. A Promptfoo run exits with code `100`. What can you conclude?
   - a) A provider error occurred
   - b) The run finished and at least one test failed or errored; you must read the report to know which
   - c) The installation is broken

4. A local run reports `model "nemotron-3-nano:4b" not found`. Which layer is this?
   - a) A failed assertion
   - b) A provider error: the request never reached the model
   - c) A wrong expected value

5. Why does the course use `npm ci` and `npx --no-install promptfoo`?
   - a) They are faster
   - b) They use the exact locked versions and never silently download a different tool
   - c) They are required by Git

6. Where may an API key be stored?
   - a) In the YAML configuration, if the file is private
   - b) In a command argument
   - c) In an environment variable you set privately, or entered through hidden input; never in files, arguments, logs, reports or recordings

7. The free OpenRouter route returns two passes. What does that show?
   - a) That one specific named model is better than the local model
   - b) That the optional hosted route worked for those requests; the model behind the free router may differ between runs, so it is not a controlled comparison
   - c) That the local setup is unnecessary

8. You add a `DONE` case but leave the expected value `READY`. The model answers `DONE`. Which layer failed?
   - a) The model
   - b) The input
   - c) The oracle (the expectation)

9. The strengthened suite fails on the wrong fixture answer and passes on the correct one. Which is the right way to get a green result for the real policy?
   - a) Remove the `30 days` assertion
   - b) Fix the answer under test; keep the check
   - c) Lower the score threshold

10. `promptfoo view` opens a dashboard. Which statement is correct?
    - a) It uploads your results to a public site
    - b) It starts a local web server that shows evaluations saved on this computer: the matrix, responses, pass/fail, scores, and latency and tokens where recorded
    - c) It reruns every test

---

## Answers and explanations

1. **b.** The weak check proves only that the word appears. A green result is only as good as its check. Lecture 1.5 strengthens it.
2. **b.** Other sources of variation remain (model, hardware, routing, caching, sampling details). Deterministic checks remain essential.
3. **b.** Exit `100` covers failed assertions and provider errors. The row says which: use `failureReason` in the report, the summary script, or the dashboard.
4. **b.** The question never reached the model. Fix the installation (`ollama pull`), then rerun. Do not change assertions for a provider error.
5. **b.** `npm ci` installs exactly the lockfile. `--no-install` makes a missing local Promptfoo an error instead of a download.
6. **c.** Keys in files, arguments, logs, reports, chats or recordings should be treated as exposed. The helper reads the key from the environment or hidden input, passes it only in memory, and redacts output.
7. **b.** The free router selects among available free models. It also has rate limits. Connectivity evidence is not a model comparison, and the report does not name the model that answered.
8. **c.** The model did what was asked. The expectation was wrong. Fix the expected value, not the model.
9. **b.** Weakening a check to get green hides the problem. Change the answer under test, or fix the oracle only if the expectation itself was wrong.
10. **b.** It is local (default port 15500). Use it to explore and investigate; use exit codes and summaries for automation.

## Scoring guide

9-10: ready for Module 2. 6-8: reread the lecture pages for the questions you missed. 0-5: repeat the Module 1 lab, starting with Part A.
