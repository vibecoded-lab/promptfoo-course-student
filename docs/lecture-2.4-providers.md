# Lecture 2.4 add-on: compare three providers with identical tests

Checkpoint: `lecture-2.4-providers` (branch: `git switch -c my-2.4-providers lecture-2.4-providers`, then `npm ci`).
Labels: **local/free** Nemotron via Ollama; **free** pinned OpenRouter model `recursive/flint-v1.1:free` (needs `OPENROUTER_API_KEY`); **optional paid** DeepSeek `deepseek-flash` (needs `DEEPSEEK_API_KEY`, about USD 0.001 per five-case run). The core course never requires a paid key. Set keys privately in your own terminal profile; never paste them into YAML or chat.

## What you reproduce

1. `configs/providers-compare.yaml` - one prompt (`support-v2`), one dataset (`datasets/dev.yaml`), three providers. Only the provider changes.
2. `docs/final-results/compare-results-original-2026-12-30.json` - the original recorded run: Nemotron 4/5, OpenRouter 4/5, DeepSeek 5/5.
3. Two real failures, kept as evidence:
   - **POL-01 Nemotron**: the answer is correct but contains U+202F (narrow no-break space) between `30` and `days`, so `icontains: 30 days` fails. A formatting defect, not a business-meaning defect.
   - **POL-02 OpenRouter**: an empty answer. The model used all 512 completion tokens on hidden reasoning and returned no visible text.
4. `configs/providers-compare-normalized.yaml` - adds `options.transform` that replaces U+00A0 and U+202F with a space, and a named `non-empty` assertion. The business assertions are unchanged.
5. `configs/providers-compare-budget.yaml` - raises only the OpenRouter output budget to 2048 so the free model can answer.

## Commands (Git Bash, from the repository root)

```bash
node scripts/show-codepoints.mjs docs/final-results/compare-results-original-2026-12-30.json POL-01 local-nemotron
node scripts/show-codepoints.mjs docs/final-results/compare-results-original-2026-12-30.json POL-02 openrouter-free-flint
npx --no-install promptfoo eval -c configs/providers-compare.yaml --no-cache --max-concurrency 1 --no-share -o reports/compare.json
node scripts/summarize-providers.mjs reports/compare.json
npx --no-install promptfoo eval -c configs/providers-compare-normalized.yaml --no-cache --max-concurrency 1 --no-share -o reports/compare-normalized.json
npx --no-install promptfoo eval -c configs/providers-compare-budget.yaml --no-cache --max-concurrency 1 --no-share -o reports/compare-budget.json
```

Exit code 100 means at least one assertion failed; that is a result, not a crash. Your numbers may differ from the recorded ones: models change, free routes vary, and five cases are not a benchmark.

## Local-only path (no cloud key)

Remove the two cloud providers from the copy of the YAML, or use `--filter-providers local-nemotron`. You can still reproduce the Unicode failure from the saved original results and the normalization fix.

## Exercise

Acceptance criteria:

- Reproduce the U+202F finding with `show-codepoints.mjs` and explain it in one sentence.
- Explain why normalizing whitespace is acceptable but loosening `icontains: 30 days` to `icontains: days` would not be.
- Add one case to a copy of the dataset that requires the 14-day archived rule to be rejected, and run it against at least one provider.
- Write two sentences on why five cases do not rank the providers.

Solution notes: `exercises/2.4-providers/solution.md`.

