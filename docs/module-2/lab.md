# Module 2 lab: a controlled evaluation

<!-- LAB-PREFACE:START (standard preface; the numbered tasks below are the lab) -->
| | |
|---|---|
| **Estimated time** | about 60-90 minutes |
| **Code checkpoint** | `lecture-2.5-end`: `git switch -c my-module-2 lecture-2.5-end` (your own branch; never edit the tag) |
| **Where to read this lab** | On `main` or in the guide worktree. The lab text is not inside the `lecture-2.5-end` code checkpoint; see [GETTING_STARTED.md](../GETTING_STARTED.md#2-the-guide-worktree-docs-exercises-labs-and-quizzes) |
| **Prerequisites** | Lectures 2.1-2.5 watched. Ollama with `nemotron-3-nano:4b` for the live runs; `llama3.2:1b` only if you add a second model. |
| **Provider** | Local Ollama; optional free OpenRouter or paid DeepSeek only through the add-on in [../PROVIDER_ADDONS.md](../PROVIDER_ADDONS.md) |
| **Terminal** | Bash (Git Bash on Windows) |
| **Solution** | [lab-solution.md](lab-solution.md) (try the lab first) |
<!-- LAB-PREFACE:END -->

1. Calculate the planned calls for your own matrix (prompts x models x cases x repeats) before running anything.
2. Add two new reviewed cases to `datasets/dev.yaml` and pass `npm run review:dataset` and `npm run check:vars`. (See the lecture 2.2 page for the review command.)
3. Save a baseline with `--repeat 1 --no-cache`, plus a manifest with `npm run run:metadata`.
4. Change one sentence of `prompts/support-v2.txt`, run a candidate, and compare with `npm run compare:runs`.
5. Write `reports/regression-triage.md`: observation, one alternative explanation, one isolating rerun.
6. Restore the prompt and save a repaired report under a new name.

Expected: three separate report files; a triage note that does not claim more than one observation supports. If nothing regressed, record that.

See [lab-solution.md](lab-solution.md) for the assessment criteria.

<!-- LAB-FOOTER:START -->
## Acceptance criteria

Three separate report files exist (baseline, candidate, repaired); the call budget matches the run metadata; your triage note separates observation from cause and names one isolating rerun.

## Troubleshooting

- `npm run check:vars` fails: a variable is unresolved; fix the dataset, not the checker.
- A second run finishes in seconds: it was cached; add `--no-cache`.
- Ollama refused or slow: start Ollama, `ollama list`, wait for the first (loading) request.
- More in [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md).

## Solution and next step

[lab-solution.md](lab-solution.md) holds the assessment criteria or answer outline. Then take the [Module 2 quiz](quiz.md); its answers are in [quiz-answers.md](quiz-answers.md).
<!-- LAB-FOOTER:END -->
