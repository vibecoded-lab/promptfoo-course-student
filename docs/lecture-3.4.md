# Lecture 3.4: rubrics, factuality and an explicit judge

Follow along: `git switch -c my-lecture-3.4 lecture-3.4-start`, then `npm ci`. Ollama with `nemotron-3-nano:4b` must be running.

## Goal
Add model-graded assertions without giving up exact ones. The judge is a second model role and is configured explicitly in `defaultTest.options.provider`; nothing falls back to a paid default grader.

## Files
| File | Role |
| --- | --- |
| `configs/judge.yaml` | Echo target (no model) plus explicit local judge; `llm-rubric`, `factuality`, exact `icontains-all` coverage and a no-guarantee check |
| `fixtures/judge-no-explicit-grader.yaml` | DELIBERATELY INCOMPLETE starting config: no grader named, so rubric and factuality fall back to the default grader (an OpenAI key error here, reported as errors, not failures) |
| `datasets/judge-candidates.yaml` | Three labelled candidates: complete, wrong (14 days), correct but incomplete. They are supplied text, not model output |
| `scripts/show-components.mjs` | One line per assertion with its reason, so you read reasons and not one number |
| `tests/judge-config.test.mjs` | The exact coverage check matches each label; the judge is explicit |

## Commands
```bash
npx --no-install promptfoo eval -c configs/judge.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.4-judge.json
node scripts/show-components.mjs reports/3.4-judge.json
```

## What to expect (one run on the recording machine; yours may differ)
- Complete answer: all four checks pass.
- Wrong 14-day answer: rubric, factuality and coverage fail; the no-guarantee check passes.
- Short, correct but incomplete answer: rubric and factuality **pass** (the local judge missed the required conditions even though the rubric asked for them), while the exact coverage check **fails**. That is the reason the exact checks stay.

A malformed judge reply is an error, not a pass. A single run is one observation of a small model; Lecture 3.5 measures judge behaviour against human labels.
