# Choosing and switching model providers

Checkpoint for the provider-switching demonstrations: `final-provider-switch` (`git fetch origin --tags`, `git switch -c my-providers final-provider-switch`, `npm ci`).
The core course needs **no** paid credits. Cloud providers are optional extensions. Keys come from environment variables set privately in your own terminal profile; never put a key in YAML, a command line, a log or a chat.

## What to choose, and why it depends

| Need | Local Ollama | Free OpenRouter model | DeepSeek `deepseek-flash` | Other Promptfoo providers |
|---|---|---|---|---|
| Cost | none (your hardware) | free, but rate-limited | paid per token (small here: about USD 0.001 per five-case run) | provider pricing |
| Privacy | data stays local | sent to a third party | sent to a third party | varies |
| Limits | hardware speed | daily request cap (50 per account per day for `:free`), per-minute caps, models come and go | account balance | rate limits and quotas |
| Risks seen in this course | Unicode spaces in output | empty answers (hidden reasoning used the token budget), slow queues, 429 | none observed on small datasets; still not infallible | check capabilities: structured output, tool calling, judge reliability |

Not every model supports every feature (JSON output, tool calling, long context). Verify a feature before you depend on it, and verify current pricing on the provider's own page. This table is not a ranking.

## Switching providers without changing the requirement

Only the `providers` block changes. The prompt, the dataset and the assertions are the evaluation requirement and stay identical.

```yaml
providers:
  - id: ollama:chat:nemotron-3-nano:4b      # local, free
    label: local-nemotron
    config: { temperature: 0, num_predict: 512, showThinking: false, maxRetries: 0 }
  - id: openrouter:recursive/flint-v1.1:free # free cloud, pinned id, never a paid fallback
    label: openrouter-free-flint
    config: { temperature: 0, max_tokens: 512, showThinking: false, maxRetries: 0 }
  - id: deepseek:deepseek-flash              # paid cloud, optional
    label: deepseek-flash
    config: { temperature: 0, max_tokens: 512, showThinking: false, maxRetries: 0 }
```

Run any subset without editing the file:

```bash
npx --no-install promptfoo eval -c configs/providers-compare.yaml --filter-providers "local-nemotron|deepseek-flash" --no-cache --max-concurrency 1 -o reports/providers/mine.json
node scripts/summarize-providers.mjs reports/providers/mine.json
```

Another compatible provider: take its id and required environment variable from the Promptfoo provider documentation, add one block with a `label`, and run the same dataset.

## Candidate and judge are separate choices

The model under test is `providers`. The model that grades is `defaultTest.options.provider` (or `options.provider` on one assertion). Change one while the other stays fixed.

- `configs/judge-calibration.yaml`: local Nemotron judge.
- `configs/judge-deepseek.yaml`: DeepSeek judge. `configs/judge-openrouter.yaml`: free OpenRouter judge.
- Every `llm-rubric` or `factuality` assertion is an **extra request**. A 5-case run with one model-graded assertion per case makes 5 candidate + 5 judge requests. Estimate: requests x (input tokens x input price + output tokens x output price); Promptfoo reports tokens per provider in the dashboard and in `scripts/summarize-providers.mjs`.
- Calibrate any judge against human labels: `node scripts/calibrate-judge.mjs reports/judges/<report>.json --labels datasets/calibration.yaml`.

## Investigating provider errors

| Symptom | Likely class | Check |
|---|---|---|
| 429, "rate limit", run seems to hang | rate limit | look at the log; see [the incident record](final-results/openrouter-rate-limit-2026-12-30.md); use `maxRetries: 0`, bounded timeout, another verified provider |
| 401/403 | authentication | key present? (`[ -n "$DEEPSEEK_API_KEY" ]`, prints nothing) |
| balance / billing error (DeepSeek) | account | stop; top up yourself; do not retry in a loop |
| empty output, tokens equal `max_tokens` | token budget spent on hidden reasoning | raise the limit for that provider, name the defect with a non-empty assertion |
| `Thinking:` prefix breaks JSON assertions | formatting | `showThinking: false` |
| assertion fails but the answer reads fine | formatting defect (e.g. U+202F) | `node scripts/show-codepoints.mjs <report> <case> <provider>`; normalize, do not weaken |

Never present a fallback provider's result under the original provider's name.

## Cloud CI

`.github/workflows/cloud-evaluation.yml` is manual (`workflow_dispatch`), runs only on `main`, uses the `cloud-evaluation` environment and needs **only the secret of the provider you choose**: `provider=deepseek` needs `DEEPSEEK_API_KEY` and nothing else; `provider=openrouter` needs `OPENROUTER_API_KEY`. The default offline CI never uses a secret and is the only workflow that runs for pull requests or forks. Add the secrets privately in Settings, Environments, `cloud-evaluation`.
