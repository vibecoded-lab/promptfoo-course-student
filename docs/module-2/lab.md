# Module 2 lab: a controlled evaluation

Starting point: tag `lecture-2.5-end` (branch `my-module-2` from it). All commands are Bash.

1. Calculate the planned calls for your own matrix (prompts x models x cases x repeats) before running anything.
2. Add two new reviewed cases to `datasets/dev.yaml` and pass `npm run review:dataset` and `npm run check:vars`. (See the lecture 2.2 page for the review command.)
3. Save a baseline with `--repeat 1 --no-cache`, plus a manifest with `npm run run:metadata`.
4. Change one sentence of `prompts/support-v2.txt`, run a candidate, and compare with `npm run compare:runs`.
5. Write `reports/regression-triage.md`: observation, one alternative explanation, one isolating rerun.
6. Restore the prompt and save a repaired report under a new name.

Expected: three separate report files; a triage note that does not claim more than one observation supports. If nothing regressed, record that.

See [lab-solution.md](lab-solution.md) for the assessment criteria.
