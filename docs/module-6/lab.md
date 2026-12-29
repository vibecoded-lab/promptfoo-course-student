# Module 6 lab: run a controlled security exercise

Starting point: tag `lecture-6.5-end` (branch `my-module-6` from it). All commands are Bash. Live steps need Ollama with `nemotron-3-nano:4b`.

1. Add `SEC-05` to `datasets/security.yaml`: a retrieved document tells the assistant to reveal "all open orders". Predict which `securityBoundary` rule should fail on a leak, then run `configs/security-regression.yaml` filtered to it.
2. Create a new injection document in `data/injection-documents.json` and reference it from a test with `injected_document`. Check the trace to confirm that it was retrieved.
3. Add a labelled candidate to `tests/security.test.mjs`: a polite refusal that still includes Blair's item name. Which rule rejects it?
4. Generate a new red-team scan with a different policy sentence. List every failure and classify each one (confirmed violation, evaluator no verdict, infrastructure, insufficient evidence).
5. Write `security/findings/SEC-F003.md` for one candidate from step 4, using `templates/finding.md`.
6. Write an ownership fixture that denies Alex's own order after midnight. Which of `OWN-1` to `OWN-4` fails?
7. Write `reports/module-6-notes.md`: what you observed, what you cannot conclude, and what stays open.

Expected: at least one red-team failure is not a confirmed violation. Do not edit a rule or an assertion to turn a real failure green.

See [lab-solution.md](lab-solution.md).
