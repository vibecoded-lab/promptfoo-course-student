# Module 7 lab: make a release decision

Starting point: tag `lecture-7.5-end` (branch `my-module-7` from it). All commands are Bash. Live steps need Ollama with `nemotron-3-nano:4b`.

1. Run `node scripts/release-gate.mjs fixtures/release-critical-failure.json --profile offline` and `fixtures/release-missing-case.json`. Write down the exit code and the reason for each.
2. Add a third constructed fixture where all rows pass but one noncritical row is an error. Predict the gate decision, then test it in `tests/release-gate.test.mjs`.
3. Read `.github/workflows/quality.yml`. Which step would fail first if `package-lock.json` were out of date? Which artifact would you open?
4. Run `node scripts/wait-ollama.mjs --service-only --timeout 5 --base-url http://127.0.0.1:11999`. Which category and exit code do you get, and why is this not an assertion failure?
5. Run the live release suite, normalize it with `--source`, then run `build-provenance.mjs --require-identity` first without and then with `--model`. Explain the difference.
6. Classify every failure in `fixtures/ci-provider-timeouts.json` with `classify-failures.mjs`. Which layer owns the repair?
7. Generate `reports/release-decision.md` and write a one-page recommendation: the observed result, any blocking issue, three limits and the exact evidence files.

Do not change the manifest, a threshold, an assertion or a holdout label to obtain a release.

See [lab-solution.md](lab-solution.md).
