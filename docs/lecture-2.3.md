# Lecture 2.3: Compare two prompt versions

**Format:** hands-on. Run two prompt versions through the same provider, dataset and assertions, then read the per-case difference without overclaiming.

## Follow along

```bash
git fetch origin --tags
git switch -c my-lecture-2.3 lecture-2.3-start
npm ci
```

Terminal: Git Bash. Requires Ollama and `nemotron-3-nano:4b`.

## Files introduced or changed

| File | Role |
|---|---|
| `prompts/support-v1.txt` | Baseline: concise, returns rule only. No damaged-item or unsupported-question instruction. Kept unchanged |
| `prompts/support-v2.txt` | Candidate from 2.2: explicit policy, damage escalation, abstention |
| `configs/matrix.yaml` | Both prompts, one provider, the development dataset only |
| `scripts/compare-prompts.mjs` | One row per case ID, one column per prompt label (`npm run compare:prompts -- <report>`) |
| `scripts/check-vars.mjs` | Now resolves `file://` paths relative to the checked config's folder (`--config configs/matrix.yaml`) |

## Commands

```bash
npm run --silent check:vars -- --config configs/matrix.yaml
npx --no-install promptfoo eval -c configs/matrix.yaml --no-cache --no-share --max-concurrency 1 -o reports/2.3-prompts.json
echo "exit code: $?"
npm run --silent compare:prompts -- reports/2.3-prompts.json
npm run --silent report -- reports/2.3-prompts.json --full
```

Planned size: 2 prompts x 1 provider x 5 cases = 10 target responses, no model judge.

## Observed result (author's run, Promptfoo 0.128.0, local Nemotron)

- 8 passed, 2 failed, 0 errors; exit code 100 (a failed assertion, not an infrastructure error).
- v1 failed **POL-04**: it replied that it can replace the item or issue a refund. It promised an outcome the policy forbids.
- v1 failed **POL-05**: it answered "we don't offer a lifetime warranty", an invented statement. The policy says nothing about warranties, so the right answer is to say it does not know.
- v2 passed all five. No regressions. POL-01..03 were unchanged.

Your output can differ: a local model is not guaranteed to repeat exactly.

## What this does and does not show

- It shows that, on five cases, one run, temperature 0, v2 satisfied the checks that v1 missed, and that the added instructions plausibly explain it.
- It does not show that v2 is better in general, how often v1 fails (one run), or that passing keyword checks mean correct answers. The checks are still weak, and the model's visible "Thinking" text is included in what is checked.
- Both prompts also differ in length and in several instructions at once. Only the pair is compared; which sentence mattered is not isolated.
- Do not change expected outcomes to change the comparison.

## Exercise

`exercises/2.3/README.md`. Solution: tag `lecture-2.3-solution`.
