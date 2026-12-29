# Lecture 2.2: Variables, datasets and holdout cases

**Format:** hands-on. Move the cases out of the YAML into reviewed datasets, catch a mislabeled expectation before blaming the model, and freeze a holdout set before any tuning.

## Follow along

```bash
git fetch origin --tags
git switch -c my-lecture-2.2 lecture-2.2-start
npm ci
```

Terminal: Git Bash. Requires Ollama and `nemotron-3-nano:4b` for the live run.

## Files introduced or changed

| File | Role |
|---|---|
| `prompts/support-v2.txt` | Policy-bearing prompt (returns, damage, shipping); uses `{{question}}` |
| `datasets/dev.yaml` | Five reviewed development cases POL-01..05 with `case_id`, `critical`, `category`, `policy_source`, `facts`, `expected` |
| `datasets/holdout.yaml` | Four frozen paraphrase/combination cases HOLD-01..04. **Not run while tuning** |
| `datasets/fixtures/mislabeled.yaml` | Deliberately defective fixture (opened item labelled eligible) |
| `datasets/README.md` | Version and holdout-change policy |
| `scripts/review-dataset.mjs` | Re-derives each expected outcome from the policy facts; checks IDs and metadata (`npm run review:dataset -- <file>`) |
| `promptfooconfig.yaml` | Loads `file://prompts/support-v2.txt` and `file://datasets/dev.yaml` |
| `scripts/check-vars.mjs` | Now also resolves `file://` prompts and datasets |

## Commands

```bash
npm run --silent review:dataset -- datasets/dev.yaml            # exit 0
npm run --silent review:dataset -- datasets/fixtures/mislabeled.yaml   # exit 1: expected does not match the policy
npm run --silent check:vars
npx --no-install promptfoo eval -c promptfooconfig.yaml --no-cache --no-share --max-concurrency 1 -o reports/2.2-dev.json
echo "exit code: $?"
```

## Reading the results

- `expected` is derived from the policy facts (calendar days from delivery; day 30 qualifies, day 31 does not; opened items and missing receipts do not qualify). It is never copied from a model answer.
- Each case has a stable ID, so a result can be compared across runs.
- Author's run (Promptfoo 0.128.0, local Nemotron): 5 passed, exit 0. The model prints a `Thinking:` section before its answer and Promptfoo checks the **whole** text, so a phrase in the thinking can satisfy a check. That is a known limit of these substring checks; Module 3 adds stricter checks.
- The holdout file was reviewed but **not** executed in this lecture.

## Common errors

- `review:dataset` exit 1: read the FAIL line; fix the dataset against the policy, not against a model.
- `ECONNREFUSED 127.0.0.1:11434`: Ollama is not running (a provider error, not a quality failure).

## Exercise

`exercises/2.2/README.md`. Solution: tag `lecture-2.2-solution`.
