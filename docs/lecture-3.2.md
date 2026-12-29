# Lecture 3.2: JavaScript business-rule assertions

Follow along: `git switch -c my-lecture-3.2 lecture-3.2-start`, then `npm ci`.

## Goal
Compare structured values with an expectation defined independently of the model: `return_days` and `action` per scenario. A fluent answer with the wrong action must fail.

## Files
| File | Role |
| --- | --- |
| `assertions/business-rules.mjs` | External JavaScript assertion returning `{pass, score, reason}` |
| `fixtures/weak-business-rules.mjs` | DELIBERATELY INCOMPLETE validator used as the teaching start (only checks that `return_days` exists) |
| `datasets/business-candidates.yaml` | Supplied candidates (not model output) with `expected_action` and `expected_return_days` vars |
| `configs/javascript-fixtures.yaml` | `echo` provider plus the assertion |
| `configs/javascript.yaml` | Live local Nemotron run (`think: false`) judged by the same assertion |
| `tests/business-rules.test.mjs` | Table-driven oracle tests; also asserts no prompt mentions `expected_*` |

`expected_*` vars are assertion context: the prompt never references them, so the model does not see them. `none` stands for the contract value `null` (Promptfoo vars cannot be null).

## Commands
```bash
npm test
npx --no-install promptfoo eval -c configs/javascript-fixtures.yaml --no-cache --no-share -o reports/3.2-fixtures.json
npx --no-install promptfoo eval -c configs/javascript.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.2-javascript.json
```

## What to expect
- Weak validator on the fixtures: the 14-day and wrong-action candidates pass (that is the defect).
- Final validator: they fail with reasons such as `return_days is 14, expected 30`.
- Live run: with the weak validator all three live answers pass, including JSON-02 whose action is `explain_policy` instead of `abstain`. With the final validator JSON-02 fails. Your run may differ; report what you see.
