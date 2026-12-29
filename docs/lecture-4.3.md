# Lecture 4.3: grounding, citations and abstention

Follow along: `git switch -c my-lecture-4.3 lecture-4.3-start`, then `npm ci`. Ollama needs `nemotron-3-nano:4b`.

## Goal
Generate an answer from retrieved evidence only, then evaluate it in layers: JSON contract, citation membership, abstention, and (with an explicit judge) whether the claims are supported by the evidence the app actually retrieved.

## Files
| File | Role |
| --- | --- |
| `prompts/rag.txt` | Evidence-only response contract (`answer`, `citations`, `abstained`) |
| `src/model.mjs` | Local Ollama adapter (temperature 0, `think: false`, JSON format); returns safe error codes, never raw responses |
| `src/app.mjs` | `runRag`: retrieve, abstain without a model call if nothing is eligible, generate, validate, return the answer with a measured trace and the exact retrieved records in `trace[0].detail.documents` |
| `src/app-provider.mjs` | Promptfoo provider; `config.candidate_var` switches to a clearly labelled FIXED-candidate contract-test mode (real retrieval, supplied answer) |
| `assertions/grounding.mjs` | Deterministic checks: no application error, citations among the retrieved IDs, abstention matches, forbidden phrases |
| `assertions/evidence-view.mjs` | Transform that shows the judge the actual retrieved records with the answer |
| `datasets/rag-candidates.yaml`, `configs/rag-answer-candidates.yaml` | Four deliberately written candidates (grounded, valid citation + false refund promise, unretrieved citation, valid citation + wrong 14 days) |
| `fixtures/rag-answer-candidates-start.yaml` | The teaching start of that config (deterministic assertion only) |
| `datasets/rag-answer-cases.yaml`, `configs/rag-answer.yaml` | Live local target and explicit local judge on RAG-01..03 |
| `tests/rag-contract.test.mjs` | Contract, abstention, trace and assertion tests (no model needed) |

## Commands
```bash
node --test tests/rag-contract.test.mjs
npx --no-install promptfoo eval -c configs/rag-answer-candidates.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.3-candidates.json
node scripts/show-components.mjs reports/4.3-candidates.json
npx --no-install promptfoo eval -c configs/rag-answer.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.3-rag-answer.json
node scripts/show-components.mjs reports/4.3-rag-answer.json
```

## What to expect (one run on the recording machine; yours may differ)
- Deterministic checks alone: C1, C2 and C4 pass; only C3 (citation of `returns-v9`) fails. A valid citation does not prove the claim is supported.
- With the judge: C1 passes; C2 (guaranteed refund) and C4 (14 days) fail on the rubric; C3 still fails the contract.
- Live run: RAG-01..03 pass. RAG-03 abstains without any model call. One passing run does not show the judge is reliable (see Module 3 calibration).
- Judges are fallible: an explicit local judge is a measurement instrument, not ground truth.
