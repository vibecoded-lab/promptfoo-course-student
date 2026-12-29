# Exercise 7.4

`fixtures/ci-provider-timeouts.json` is a CONSTRUCTED report: eight required cases pass and three time out.

1. Run the release gate and the classifier on it. State the release decision.
2. Explain why "eight of eight completed cases passed" is the wrong summary.
3. A teammate wants the artifact step to upload the whole `reports/` folder and the workspace "so nothing is missing". List two problems.
4. Add a test to `tests/ci-evidence.test.mjs` that fails if a timeout row is classified as `assertion_failure`.
