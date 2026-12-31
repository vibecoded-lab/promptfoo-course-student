# Module 1 quiz

Ten multiple-choice questions, one correct answer each. Attempt them before opening [quiz-answers.md](quiz-answers.md). The questions follow the lectures and the module lab; every answer is explained there.

1. Your weak check is `contains: return` and the answer says "You can return an item within 14 days." The policy says 30 days. What does the test report, and why?
   - a) FAIL, because 14 is not 30
   - b) ERROR, because the answer is wrong
   - c) PASS, because the answer contains the word the check looks for

2. Which statement about `temperature: 0` is correct?
   - a) It guarantees identical output on every run
   - b) It makes assertions unnecessary
   - c) It reduces one source of variation but does not guarantee identical output

3. A Promptfoo run exits with code `100`. What can you conclude?
   - a) A provider error occurred
   - b) The run finished and at least one test failed or errored; you must read the report to know which
   - c) The installation is broken

4. A local run reports `model "nemotron-3-nano:4b" not found`. Which layer is this?
   - a) A failed assertion
   - b) A provider error: the request never reached the model
   - c) A wrong expected value

5. Why does the course use `npm ci` and `npx --no-install promptfoo`?
   - a) They use the exact locked versions and never silently download a different tool
   - b) They are faster
   - c) They are required by Git

6. Where may an API key be stored?
   - a) In an environment variable you set privately, or entered through hidden input; never in files, arguments, logs, reports or recordings
   - b) In the YAML configuration, if the file is private
   - c) In a command argument

7. The free OpenRouter route returns two passes. What does that show?
   - a) That the optional hosted route worked for those requests; the model behind the free router may differ between runs, so it is not a controlled comparison
   - b) That one specific named model is better than the local model
   - c) That the local setup is unnecessary

8. You add a `DONE` case but leave the expected value `READY`. The model answers `DONE`. Which layer failed?
   - a) The model
   - b) The input
   - c) The oracle (the expectation)

9. The strengthened suite fails on the wrong fixture answer and passes on the correct one. Which is the right way to get a green result for the real policy?
   - a) Remove the `30 days` assertion
   - b) Lower the score threshold
   - c) Fix the answer under test; keep the check

10. `promptfoo view` opens a dashboard. Which statement is correct?
   - a) It uploads your results to a public site
   - b) It starts a local web server that shows evaluations saved on this computer: the matrix, responses, pass/fail, scores, and latency and tokens where recorded
   - c) It reruns every test

