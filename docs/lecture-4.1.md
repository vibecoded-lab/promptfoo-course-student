# Lecture 4.1: add a real retriever

Follow along: `git switch -c my-lecture-4.1 lecture-4.1-start`, then `npm ci`. No model and no Ollama are needed.

## Goal
Move policy text out of prompts into documents, and build a transparent lexical retriever whose behaviour depends on the question. Retrieval (choosing evidence) is tested separately from generation.

## Files
| File | Role |
| --- | --- |
| `data/policies.json` | Five canonical fictional records: `returns-v2` (30 days), `damage-v1`, `shipping-v1`, archived `returns-v1` (14 days), unapproved `draft-refund-v1` (60 days) |
| `src/retriever.mjs` | `tokenize`, `isEligible`, `retrieve(question, documents, k=2)` returning `{documents, trace}` |
| `fixtures/weak-retriever.mjs` | DELIBERATELY DEFECTIVE teaching variant: no eligibility filter, constant score. Copy over `src/retriever.mjs` only to reproduce the failure |
| `tests/retriever.test.mjs` | Ranking, eligibility, tie-break, empty-result and trace tests |
| `scripts/show-retrieval.mjs` | Prints query tokens and selected IDs with scores |

## Algorithm
Normalize case and punctuation, split into Unicode letters/numbers, remove the fixed stopword list, keep unique tokens. Keep only `status: current` and `approved: true` records. Score = number of unique query tokens found in title or text. Sort by score descending, then ID ascending. Return positive scores only, up to k.

## Commands
```bash
node --test tests/retriever.test.mjs
npm run show:retrieval -- "Can I return an unopened item?"
npm run show:retrieval -- "Do you offer a lifetime warranty?"
npm test
```

## Limits
Lexical matching finds words, not meaning. It is not embedding search and will miss paraphrases (see the exercise). One-run observations are recorded in the production evidence, not here.
