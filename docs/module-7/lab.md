# Module 7 lab: make a release decision

<!-- LAB-PREFACE:START (standard preface; the numbered tasks below are the lab) -->
| | |
|---|---|
| **Estimated time** | about 90 minutes |
| **Code checkpoint** | `lecture-7.5-end`: `git switch -c my-module-7 lecture-7.5-end` (your own branch; never edit the tag) |
| **Where to read this lab** | On `main` or in the guide worktree. The lab text is not inside the `lecture-7.5-end` code checkpoint; see [GETTING_STARTED.md](../GETTING_STARTED.md#2-the-guide-worktree-docs-exercises-labs-and-quizzes) |
| **Prerequisites** | Lectures 7.1-7.5 watched; Ollama with `nemotron-3-nano:4b` for the live release run (step 5). |
| **Provider** | Offline gate, CI and provenance steps; local Ollama for the live step; cloud workflows are optional |
| **Terminal** | Bash (Git Bash on Windows) |
| **Solution** | [lab-solution.md](lab-solution.md) (try the lab first) |
<!-- LAB-PREFACE:END -->

1. Run `node scripts/release-gate.mjs fixtures/release-critical-failure.json --profile offline` and `fixtures/release-missing-case.json`. Write down the exit code and the reason for each.
2. Add a third constructed fixture where all rows pass but one noncritical row is an error. Predict the gate decision, then test it in `tests/release-gate.test.mjs`.
3. Read `.github/workflows/quality.yml`. Which step would fail first if `package-lock.json` were out of date? Which artifact would you open?
4. Run `node scripts/wait-ollama.mjs --service-only --timeout 5 --base-url http://127.0.0.1:11999`. Which category and exit code do you get, and why is this not an assertion failure?
5. Run the live release suite, normalize it with `--source`, then run `build-provenance.mjs --require-identity` first without and then with `--model`. Explain the difference.
6. Classify every failure in `fixtures/ci-provider-timeouts.json` with `classify-failures.mjs`. Which layer owns the repair?
7. Generate `reports/release-decision.md` and write a one-page recommendation: the observed result, any blocking issue, three limits and the exact evidence files.

Do not change the manifest, a threshold, an assertion or a holdout label to obtain a release.

See [lab-solution.md](lab-solution.md).

<!-- LAB-FOOTER:START -->
## Acceptance criteria

You can state the gate decision and reason for each fixture; the one-page recommendation maps each statement to an evidence file; no manifest, threshold, assertion or holdout label was changed to obtain a release.

## Troubleshooting

- `wait-ollama.mjs` exits 1 on the unreachable URL in step 4: that is the expected infrastructure category.
- `npm ci` fails: the lockfile does not match `package.json`.
- More in [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md).

## Solution and next step

[lab-solution.md](lab-solution.md) holds the assessment criteria or answer outline. Then take the [Module 7 quiz](quiz.md); its answers are in [quiz-answers.md](quiz-answers.md).
<!-- LAB-FOOTER:END -->
