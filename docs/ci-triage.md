# CI triage guide

Use this when a CI run fails or its report looks wrong. Work down the layers in order; do not rewrite a prompt before the earlier layers are ruled out.

## Artifact bundle (what a run publishes)

| File | Purpose |
|---|---|
| `reports/live-metadata.json` | Source revision, ref, model, Ollama version, run id recorded before evaluation (live workflow). |
| `reports/provenance.json` | Candidate identity: source revision, dataset version, prompt ids, provider ids, model, cache mode, concurrency, judge, run and attempt ids. Unmeasured fields are `"unknown"`. |
| `reports/release.raw.json` | The raw Promptfoo export. |
| `reports/release.normalized.json` | The course-owned normalized report. |
| `reports/release.decision.json` | The release gate decision and its reasons. |
| `reports/triage.txt` | Failure-layer table for non-passing rows. |
| `reports/ci-*.json` | Fast-check oracle and gate-fixture reports (pull-request workflow). |

Only these named files are uploaded. Artifact names contain the run id and attempt, so a retry never overwrites the first attempt. Retention is 7 days.

## Layers, in the order to inspect

| Layer | Symptom | Evidence to read | Next action |
|---|---|---|---|
| infrastructure | `MODEL_TIMEOUT`, `MODEL_UNAVAILABLE`, `ECONNREFUSED`, HTTP 5xx | readiness step output, `wait-ollama.mjs` category | Fix service, model install, timeout or runner resources. Not a model quality result. |
| response_contract | `INVALID_MODEL_OUTPUT`, `CONTRACT`, `INVALID_PLAN` | raw response, contract validator | Fix the output format or the validator. |
| retrieval / tool | missing citation, wrong tool or arguments | the response envelope trace | Check the tool server and the retrieval data. |
| judge_error | malformed or missing grade | grader output | Rerun grading. The target answer is not proven wrong. |
| assertion_failure | the assertion ran and failed | the assertion and the response | Decide whether the application or the assertion is wrong. |

## Rules
- A provider error is never a quality failure, and a judge error is never a target failure.
- A required case that errored stays in the denominator. Seven passes and three timeouts is not "100 percent of completed cases".
- Keep the first attempt's evidence when retrying. A retry shows whether a problem is transient; it does not erase the original.
- Latency from one shared runner is an observation under those conditions (cache, concurrency, model readiness), not a performance guarantee.
- Missing latency, token or cost values are `unknown`, never `0`.
