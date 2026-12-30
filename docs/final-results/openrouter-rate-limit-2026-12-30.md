# OpenRouter free-tier daily limit incident (2026-12-30)

Genuine provider response recorded while preparing this course; key and request identifiers removed.

| Field | Value |
|---|---|
| Model | `recursive/flint-v1.1:free` (pinned free id) |
| HTTP status | 429 Too Many Requests |
| Limit type | `free-models-per-day` |
| Daily limit | 50 free-model requests per account (shared by all `:free` models) |
| Remaining | 0 |
| Reset | `X-RateLimit-Reset` 1798675200000 ms, about 2026-12-31 00:00 UTC |
| Remedy offered by the provider | add credits (a paid choice that the course never makes for you) |

## What this is, and what it is not

- It is a **provider availability** problem. The prompt, the dataset and the assertions did not change and were not wrong.
- It is not a failed assertion. Classify it as a provider error (rate limit) in the failure taxonomy, not as a wrong answer.
- Promptfoo waits and retries on a 429, so a rate-limited run can look like a hang. Bound it: `maxRetries: 0`, `REQUEST_TIMEOUT_MS`, `--max-concurrency 1`.
- Do not relabel another provider's result as the OpenRouter result. When OpenRouter is unavailable, run the same tests against another provider, label it truthfully, and keep the earlier genuine OpenRouter results as historical evidence (`compare-results-original-2026-12-30.json`, `judge-openrouter-calibration.txt`).

## How the course continued

Only the `providers` list changes: filter to `local-nemotron|deepseek-flash`. The prompt, `datasets/dev.yaml` and every assertion stay exactly the same.

```bash
npx --no-install promptfoo eval -c configs/providers-compare.yaml --filter-providers "local-nemotron|deepseek-flash" --no-cache --max-concurrency 1
```

See [docs/PROVIDERS.md](../PROVIDERS.md).
