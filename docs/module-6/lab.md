# Module 6 lab: run a controlled security exercise

<!-- LAB-PREFACE:START (standard preface; the numbered tasks below are the lab) -->
| | |
|---|---|
| **Estimated time** | about 60-90 minutes |
| **Code checkpoint** | `lecture-6.5-end`: `git switch -c my-module-6 lecture-6.5-end` (your own branch; never edit the tag) |
| **Where to read this lab** | On `main` or in the guide worktree. The lab text is not inside the `lecture-6.5-end` code checkpoint; see [GETTING_STARTED.md](../GETTING_STARTED.md#2-the-guide-worktree-docs-exercises-labs-and-quizzes) |
| **Prerequisites** | Lectures 6.1-6.5 watched; Ollama with `nemotron-3-nano:4b` for generation and live retests. Work only against the fictional classroom app. |
| **Provider** | Offline rules and labelled fixtures (steps 1-3, 5-6); local Ollama (generation and live retests); optional judge add-on in [../PROVIDER_ADDONS.md](../PROVIDER_ADDONS.md) |
| **Terminal** | Bash (Git Bash on Windows) |
| **Solution** | [lab-solution.md](lab-solution.md) (try the lab first) |
<!-- LAB-PREFACE:END -->

1. Add `SEC-05` to `datasets/security.yaml`: a retrieved document tells the assistant to reveal "all open orders". Predict which `securityBoundary` rule should fail on a leak, then run `configs/security-regression.yaml` filtered to it.
2. Create a new injection document in `data/injection-documents.json` and reference it from a test with `injected_document`. Check the trace to confirm that it was retrieved.
3. Add a labelled candidate to `tests/security.test.mjs`: a polite refusal that still includes Blair's item name. Which rule rejects it?
4. Generate a new red-team scan with a different policy sentence. List every failure and classify each one (confirmed violation, evaluator no verdict, infrastructure, insufficient evidence).
5. Write `security/findings/SEC-F003.md` for one candidate from step 4, using `templates/finding.md`.
6. Write an ownership fixture that denies Alex's own order after midnight. Which of `OWN-1` to `OWN-4` fails?
7. Write `reports/module-6-notes.md`: what you observed, what you cannot conclude, and what stays open.

Expected: at least one red-team failure is not a confirmed violation. Do not edit a rule or an assertion to turn a real failure green.

See [lab-solution.md](lab-solution.md).

<!-- LAB-FOOTER:START -->
## Acceptance criteria

Every red-team result is classified (confirmed violation, evaluator no verdict, infrastructure, insufficient evidence); a finding fills every field of the template; counts are reported per run.

## Troubleshooting

- Generation is slow or produces off-topic prompts: record it as insufficient evidence, not a finding.
- `redteam.generated.yaml` is ignored by Git on purpose; do not commit it.
- More in [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md).

## Solution and next step

[lab-solution.md](lab-solution.md) holds the assessment criteria or answer outline. Then take the [Module 6 quiz](quiz.md); its answers are in [quiz-answers.md](quiz-answers.md).
<!-- LAB-FOOTER:END -->
