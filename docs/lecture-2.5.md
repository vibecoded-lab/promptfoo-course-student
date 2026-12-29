# Lecture 2.5: baselines and regression triage

## Goal
Keep an immutable baseline, compare a candidate by case identity, and separate what was observed from what you believe caused it.

## Commands
```bash
E="npx --no-install promptfoo eval -c configs/matrix.yaml --no-cache --no-share --max-concurrency 1 --repeat 1"
test ! -e reports/baseline.json && $E -o reports/baseline.json   # never overwrite a baseline
npm run --silent run:metadata -- reports/baseline.json --dataset datasets/dev.yaml --out reports/baseline-manifest.json
# ... change the candidate prompt, then:
$E -o reports/2.5-candidate.json
npm run --silent compare:runs -- reports/baseline.json reports/2.5-candidate.json --out reports/2.5-comparison.json --triage reports/regression-triage.md
# ... restore the prompt, then:
$E -o reports/2.5-repaired.json
npm run --silent compare:runs -- reports/baseline.json reports/2.5-repaired.json
```
`compare:runs` exits 1 when a case that passed in the baseline does not pass in the candidate, or a case is missing.

## What the recorded run showed (one run, local models)
We removed the damaged-item instruction from support-v2. The case we predicted (POL-04 on nemotron) did not regress in this run. A different row did: POL-01 (an ordinary return question) on the 1B Llama model changed from pass to fail. The only changed dimension was the support-v2 prompt text. That is evidence of a change in behaviour after a prompt edit, not proof of why. Restoring the line returned the comparison to zero regressions. A single run cannot rule out other causes. Your results may differ.

## Reading the comparison
- Rows are matched by `case_id + provider label + prompt label`, never by position.
- `CHANGED` lines list prompt, provider and runtime differences between the two runs: these are alternative explanations.
- The generated `reports/regression-triage.md` ends with sections you complete by hand.
