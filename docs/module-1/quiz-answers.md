# Module 1 quiz: answers and explanations

Do not read this before you have tried the [questions](quiz.md).

1. **c.** PASS, because the answer contains the word the check looks for
   The weak check proves only that the word appears. A green result is only as good as its check. Lecture 1.5 strengthens it.

2. **c.** It reduces one source of variation but does not guarantee identical output
   Other sources of variation remain (model, hardware, routing, caching, sampling details). Deterministic checks remain essential.

3. **b.** The run finished and at least one test failed or errored; you must read the report to know which
   Exit `100` covers failed assertions and provider errors. The row says which: use `failureReason` in the report, the summary script, or the dashboard.

4. **b.** A provider error: the request never reached the model
   The question never reached the model. Fix the installation (`ollama pull`), then rerun. Do not change assertions for a provider error.

5. **a.** They use the exact locked versions and never silently download a different tool
   `npm ci` installs exactly the lockfile. `--no-install` makes a missing local Promptfoo an error instead of a download.

6. **a.** In an environment variable you set privately, or entered through hidden input; never in files, arguments, logs, reports or recordings
   Keys in files, arguments, logs, reports, chats or recordings should be treated as exposed. The helper reads the key from the environment or hidden input, passes it only in memory, and redacts output.

7. **a.** That the optional hosted route worked for those requests; the model behind the free router may differ between runs, so it is not a controlled comparison
   The free router selects among available free models. It also has rate limits. Connectivity evidence is not a model comparison, and the report does not name the model that answered.

8. **c.** The oracle (the expectation)
   The model did what was asked. The expectation was wrong. Fix the expected value, not the model.

9. **c.** Fix the answer under test; keep the check
   Weakening a check to get green hides the problem. Change the answer under test, or fix the oracle only if the expectation itself was wrong.

10. **b.** It starts a local web server that shows evaluations saved on this computer: the matrix, responses, pass/fail, scores, and latency and tokens where recorded
   It is local (default port 15500). Use it to explore and investigate; use exit codes and summaries for automation.

## Scoring guide

guide

9-10: ready for Module 2. 6-8: reread the lecture pages for the questions you missed. 0-5: repeat the Module 1 lab, starting with Part A.
