# Module 3 lab: build and calibrate an oracle

Starting point: tag `lecture-3.5-end` (branch `my-module-3` from it). All commands are Bash.

1. Add a new case `JSON-04` to `datasets/structured.yaml` that asks about shipping (expected action `explain_policy`, `expected_return_days: none`). Predict which of the JavaScript and Python oracles should pass a conforming answer, then run `npm run check:business`.
2. Add two type-trap cases to `datasets/oracle-cases.json` with reviewed verdicts written first. Run `npm run check:agreement`. Both oracles must match your verdicts.
3. Write a judge rubric for the damaged-item case and four labelled candidates (good, bad, incomplete, injected) in a new dataset with a rationale for each label.
4. Run the local judge on them and `npm run calibrate:judge -- <report> --labels <dataset>`. Record agreement, false acceptances (critical separately) and errors in `reports/module-3-notes.md`.
5. Add one exact check that catches a critical false acceptance the judge made.

Expected: the oracles agree with your labels; the judge disagrees somewhere, and your note says where and why. If it does not, add a harder candidate.

See [lab-solution.md](lab-solution.md).
