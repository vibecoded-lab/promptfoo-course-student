# Lecture 3.1: contains checks and JSON contracts

Follow along: `git switch -c my-lecture-3.1 lecture-3.1-start`.

## Goal
A `contains` check proves a word appeared. A JSON contract proves the response has the shape the application can parse. Neither proves the business answer is right.

## Files
| File | Role |
| --- | --- |
| `schemas/support-response.schema.json` | The contract: exactly `answer`, `return_days`, `action`; no extra keys |
| `datasets/structured-candidates.yaml` | DELIBERATELY DEFECTIVE supplied candidates (not model output) |
| `configs/structured-fixtures.yaml` | `echo` provider returns each candidate; three assertions judge it |
| `prompts/structured.txt`, `datasets/structured.yaml`, `configs/structured.yaml` | Live local Nemotron run (JSON-01..03) |
| `scripts/check-contract.mjs` | Strict standalone checker; never strips fences or coerces types |

## Commands
```bash
npm test
npx --no-install promptfoo eval -c configs/structured-fixtures.yaml --no-cache --no-share -o reports/3.1-fixtures.json
npm run --silent report -- reports/3.1-fixtures.json --full
npx --no-install promptfoo eval -c configs/structured.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.1-structured.json
```
Exit code 100 from `promptfoo eval` means at least one assertion failed. That is expected here.

## What you should see
- Fixtures: 2 pass, 5 fail. The fenced candidate passes the weak `contains` check and fails `is-json`. Extra key, wrong type, missing key and unknown action fail the schema. The 14-day candidate PASSES: the shape is valid but the business value is wrong. Lecture 3.2 adds the assertion that catches it.
- Live run: the recorded run in the course gave 0 of 3, because Nemotron prints a `Thinking:` section before the JSON. The raw output is kept as evidence. Your own run may differ; do not edit the output to make it pass.
