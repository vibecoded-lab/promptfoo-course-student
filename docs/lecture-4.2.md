# Lecture 4.2: measure retrieval precision and recall

Follow along: `git switch -c my-lecture-4.2 lecture-4.2-start`, then `npm ci`. No model and no Ollama are needed.

## Goal
Compare retrieved document IDs with reviewed relevant IDs using one fixed metric contract, and see how a wrong denominator hides a problem.

## Metric contract (whole course)
- `precision_at_k = hits / k` (missing result slots count as non-relevant)
- `recall_at_k = hits / number of unique reference IDs`
- hits are counted in the first k returned slots only
- duplicate IDs (retrieved or reference) are a contract failure
- empty reference set: both metrics are `null`; a separate assertion requires an empty retrieval (abstention)

## Files
| File | Role |
| --- | --- |
| `src/retriever.mjs` | adds `retrievalMetrics(retrievedIds, relevantIds, k)` |
| `fixtures/weak-retrieval-metrics.mjs` | DELIBERATELY DEFECTIVE: precision divides by the number of returned slots. Copy over `src/retriever.mjs` only to reproduce the failure |
| `src/retrieval-provider.mjs` | Promptfoo custom provider: runs the real retriever, returns IDs, scores and tokens as JSON (no model) |
| `assertions/retrieval.mjs` | reads `relevant_ids` and `forbidden_ids` from test vars; fails on a missed relevant ID, a forbidden ID or an invalid list; reports precision/recall |
| `datasets/retrieval-cases.yaml`, `configs/rag-retrieval.yaml` | RAG-01, RAG-02, RAG-03 (unsupported, empty reference) and SHP-01 |
| `datasets/retrieval-holdout.yaml`, `configs/rag-retrieval-holdout.yaml` | four frozen paraphrase questions; do not edit them to make the baseline pass |
| `tests/retrieval-metrics.test.mjs` | metric edge cases and assertion behaviour |

## Commands
```bash
node --test tests/retrieval-metrics.test.mjs
npx --no-install promptfoo eval -c configs/rag-retrieval.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.2-retrieval.json
node scripts/show-components.mjs reports/4.2-retrieval.json
npx --no-install promptfoo eval -c configs/rag-retrieval-holdout.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.2-holdout.json
node scripts/show-components.mjs reports/4.2-holdout.json
```

## What to expect (deterministic)
- Main cases: 4 pass. RAG-02 retrieves only `damage-v1` for k = 2, so precision@2 is 0.5 (the defective denominator reports 1).
- Holdout: HLD-04 passes; HLD-01 (retrieves `shipping-v1`), HLD-02 and HLD-03 (empty) miss. That is the lexical baseline's real limitation.
- A pass here means the relevant document was retrieved with no forbidden document. It is not an answer-quality claim.
