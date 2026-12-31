# Module 3 lab: build and calibrate an oracle

<!-- LAB-PREFACE:START (standard preface; the numbered tasks below are the lab) -->
| | |
|---|---|
| **Estimated time** | about 60-90 minutes |
| **Code checkpoint** | `lecture-3.5-end`: `git switch -c my-module-3 lecture-3.5-end` (your own branch; never edit the tag) |
| **Where to read this lab** | On `main` or in the guide worktree. The lab text is not inside the `lecture-3.5-end` code checkpoint; see [GETTING_STARTED.md](../GETTING_STARTED.md#2-the-guide-worktree-docs-exercises-labs-and-quizzes) |
| **Prerequisites** | Lectures 3.1-3.5 watched; Python 3 on your path (`py -3` on Windows Git Bash); Ollama with `nemotron-3-nano:4b` for the judge step. |
| **Provider** | Offline oracles (steps 1-2); local Ollama judge (steps 3-4); optional paid judge add-on in [../PROVIDER_ADDONS.md](../PROVIDER_ADDONS.md) |
| **Terminal** | Bash (Git Bash on Windows) |
| **Solution** | [lab-solution.md](lab-solution.md) (try the lab first) |
<!-- LAB-PREFACE:END -->

1. Add a new case `JSON-04` to `datasets/structured.yaml` that asks about shipping (expected action `explain_policy`, `expected_return_days: none`). Predict which of the JavaScript and Python oracles should pass a conforming answer, then run `npm run check:business`.
2. Add two type-trap cases to `datasets/oracle-cases.json` with reviewed verdicts written first. Run `npm run check:agreement`. Both oracles must match your verdicts.
3. Write a judge rubric for the damaged-item case and four labelled candidates (good, bad, incomplete, injected) in a new dataset with a rationale for each label.
4. Run the local judge on them and `npm run calibrate:judge -- <report> --labels <dataset>`. Record agreement, false acceptances (critical separately) and errors in `reports/module-3-notes.md`.
5. Add one exact check that catches a critical false acceptance the judge made.

Expected: the oracles agree with your labels; the judge disagrees somewhere, and your note says where and why. If it does not, add a harder candidate.

See [lab-solution.md](lab-solution.md).

<!-- LAB-FOOTER:START -->
## Acceptance criteria

Your oracles agree with your pre-written labels; the calibration note reports agreement, false acceptances (critical separately) and errors; one deterministic check catches a critical false acceptance.

## Troubleshooting

- `npm run test:python` cannot find Python: install Python 3 and reopen the terminal.
- Oracle disagreement: investigate whether the verdict or the oracle is wrong; do not edit a verdict after seeing a result without a written reason.
- Judge returns no verdict: that is an evaluator error, not a pass.
- More in [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md).

## Solution and next step

[lab-solution.md](lab-solution.md) holds the assessment criteria or answer outline. Then take the [Module 3 quiz](quiz.md); its answers are in [quiz-answers.md](quiz-answers.md).
<!-- LAB-FOOTER:END -->
