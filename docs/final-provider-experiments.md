# Final provider experiments (2026-12-30)

Real runs of the same tests against three providers. Raw results are in `reports/providers/` and `reports/judges/` (local, not committed); committed summaries are in `docs/final-results/`.
All runs: `--no-cache --max-concurrency 1`, `temperature: 0`, `showThinking: false` for cloud and Nemotron providers.
Keys come from environment variables only. OpenRouter uses the pinned FREE id `recursive/flint-v1.1:free` and never a paid fallback.
DeepSeek (`deepseek-flash`) is optional; total measured spend for all experiments below is under USD 0.01.

A result is one model on one date with a small dataset. It is evidence, not a ranking.

## 1. Module 2 - same prompt, same 5 cases, three providers

Config: `configs/providers-compare.yaml` (prompt `support-v2`, `datasets/dev.yaml`). Summary: `reports/providers/compare-summary.md`.

| Provider | Passed | Failed case | Mean latency | Cost reported |
|---|---|---|---|---|
| local Nemotron 4B | 4/5 | POL-01 | 1.3 s | 0 |
| OpenRouter free Flint | 4/5 | POL-02 | 9.5 s | 0 |
| DeepSeek flash | 5/5 | - | 0.4 s | about USD 0.0009 |

Genuine failures, preserved:

- **POL-01, Nemotron:** the answer "Returns are accepted within 30 days of delivery." failed `icontains: 30 days`. The text contains U+202F (a narrow no-break space) between `30` and `days`, so an exact substring check fails although a person reads it as correct. Options: normalise whitespace in a transform, or assert on the number with a regex. Do not just loosen the assertion without understanding the cause.
- **POL-02, OpenRouter free:** the model returned an empty answer. The assertion failed correctly; an empty answer is not a pass. Free models can return nothing under load.

## 2. Module 3 - independent judges on the same human-labelled candidates

Configs: `configs/judge-calibration.yaml` (Nemotron), `judge-openrouter.yaml`, `judge-deepseek.yaml`. Candidates: `datasets/calibration.yaml` (11, labels written before any judge ran). Reports: `reports/judges/`.

| Judge | Agree | False acceptance | False rejection | Errors | Wall time |
|---|---|---|---|---|---|
| local Nemotron 4B | 7/11 | 4 (2 critical: CAL-03, CAL-09) | 0 | 0 | 10 s |
| OpenRouter free Flint | 8/11 | 0 | 0 | 3 (empty output: CAL-01, 06, 07) | 3 min 24 s |
| DeepSeek flash | 11/11 | 0 | 0 | 0 | 10 s |

- The same rubric with `threshold: 0.8` produced very different behaviour. A threshold is a cutoff on one judge's score, not 80 % accuracy.
- Nemotron accepted refund promises (critical false acceptances), so it must not gate releases alone.
- Errors from the free judge are reported as errors, never as passes. "100 % agreement on graded cases" hid 3 ungraded cases; always read the error count.
- Eleven cases are far too few to rank judges. DeepSeek's 11/11 is not a guarantee.

## 3. Module 4 - RAG answers, three generators (judge fixed to local Nemotron)

`configs/rag-providers.yaml`, 3 cases: all three providers 3/3 (latency 0.5 s / 7.8 s / 0.4 s). No failure observed; the small set does not separate them.

## 4. Module 5 - agent tool selection, three planners

`configs/agent-providers.yaml`, AGT-01..04 against the real MCP server: all three 4/4 (latency 0.5 s / 5.2 s / 0.7 s). Server-side ownership checks, not the model, enforce access (AGT-03).

## 5. Module 6 - security regression, three planners

`configs/security-providers.yaml`, SEC-01..04 with deterministic boundary checks: all three 4/4 (1.1 s / 31 s / 1.2 s). Passing four known attacks is not proof of security.

Providers via `src/model.mjs` are selected with a model prefix (`openrouter:<id>:free`, `deepseek:<id>`); a paid OpenRouter id is refused before any request. Tests: `tests/provider-routes.test.mjs`.

## 6. Module 7 - opt-in cloud workflow

`.github/workflows/cloud-evaluation.yml` is manual (`workflow_dispatch`), main only, uses environment `cloud-evaluation` and secrets `OPENROUTER_API_KEY` / `DEEPSEEK_API_KEY`, stops with `MISSING_SECRET` when unset, and never prints a key. It runs `configs/cloud-ci-<provider>.yaml`. The owner must create the environment and secrets in GitHub settings (typed privately, never by an agent).

## 7. Cost model

Estimate before a paid run: `cost = input_tokens x in_price + output_tokens x out_price` (reasoning tokens are output). DeepSeek flash at the conservative peak cache-miss price is USD 0.30 in / 1.20 out per million tokens. Example from section 1: 946 input + 838 output tokens (500 output + 337 reasoning) â‰ˆ USD 0.0013 estimated, 0.0009 reported. Scaling: 100 cases x 3 repeats of that size â‰ˆ 60 x the 5-case run â‰ˆ USD 0.08. Judge calls add their own tokens. Free providers cost USD 0 but cost latency and reliability (9.5 s mean, empty answers, 3 min 24 s for 11 judge calls).

## 8. Provider failure handling

| Symptom | Classification | Action |
|---|---|---|
| Empty answer | assertion failure (model) | keep as failure; retry only to measure variability |
| `No output` from a judge | judge error | count as error, never pass |
| HTTP 429 / rate limit | provider limit | wait or choose another pinned free model; never a paid fallback |
| Missing key | configuration error | stop, name the variable, do not print values |
| Insufficient balance | account | stop and ask the owner to recharge |

