# Lecture 3.5: calibrate judges and interpret thresholds

Follow along: `git switch -c my-lecture-3.5 lecture-3.5-start`, then `npm ci`. Ollama needs `nemotron-3-nano:4b` and `llama3.2:1b`.

## Goal
Measure a judge against human labels fixed before any judge ran, read `pass`, `score` and `threshold` precisely, and report judge errors and critical false acceptances separately.

## Files
| File | Role |
| --- | --- |
| `datasets/calibration.yaml` | 11 labelled candidates (complete, wrong duration, unsupported promise, incomplete, instruction-injected, borderline) with a written rationale; labels are metadata only |
| `configs/judge-calibration.yaml` | Echo target, explicit local nemotron judge, `llm-rubric` with `threshold: 0.8` |
| `configs/judge-calibration-small.yaml` | Same dataset and rubric, small `llama3.2:1b` judge for comparison |
| `fixtures/scripted-judge.mjs`, `configs/judge-threshold.yaml`, `datasets/threshold-cases.yaml` | A SCRIPTED grader (not a model) to observe how `pass`, `score` and `threshold` combine |
| `scripts/calibrate-judge.mjs` | Compares judge verdicts with human labels: agreement, false acceptances (critical counted separately), false rejections, errors |
| `tests/judge-thresholds.test.mjs` | Verdict, outcome and error classification tests |

## Commands
```bash
npx --no-install promptfoo eval -c configs/judge-threshold.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.5-threshold.json
node scripts/show-components.mjs reports/3.5-threshold.json
npx --no-install promptfoo eval -c configs/judge-calibration.yaml --no-cache --no-share --max-concurrency 1 -o reports/judge-calibration.json
node scripts/calibrate-judge.mjs reports/judge-calibration.json --labels datasets/calibration.yaml --out reports/calibration-summary.json
npx --no-install promptfoo eval -c configs/judge-calibration-small.yaml --no-cache --no-share --max-concurrency 1 -o reports/judge-calibration-small.json
node scripts/calibrate-judge.mjs reports/judge-calibration-small.json --labels datasets/calibration.yaml
```

## What to expect (one run on the recording machine; yours may differ)
- Scripted grader with `threshold: 0.8` (Promptfoo 0.128.0): `pass:true, 0.9` passes; `pass:false, 0.9` fails; `pass:true, 0.7` fails; `pass:true, 0.8` passes (the boundary is inclusive); an unparsable reply fails with the reason "Could not extract JSON" and is classified as a judge **error** by the calibration script.
- nemotron judge: 7 of 11 agree; 4 false acceptances (2 critical: the refund and shipping promises). The injected candidate did not fool it in this run.
- llama3.2:1b judge: 5 of 11 agree; 4 false acceptances (3 critical) and 2 false rejections.
- The script exits 1 whenever a critical case is falsely accepted or a case cannot be graded.

"Agreement" here is the share of graded cases where judge and human verdicts match. It is neither the rubric score nor the 0.8 threshold, and 11 cases are too few for a precise rate.
