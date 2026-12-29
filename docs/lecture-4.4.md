# Lecture 4.4: Stale, conflicting and irrelevant documents

Follow along: `git switch -c my-lecture-4.4 lecture-4.4-start`, then `npm ci`.

## Requirement
Archived (14 days) and unapproved (60 days) records must never enter the context. The current approved policy (30 days) is authoritative. These are metadata rules, enforced in code before ranking.

## What changes
- `data/adversarial-documents.json`: an approved but irrelevant record, loaded only by the adversarial config.
- `src/retrieval-provider.mjs`: optional `extra_documents` config.
- `datasets/stale-cases.yaml` (STALE-01) added to `configs/rag-retrieval.yaml`; `datasets/noise-cases.yaml` + `configs/rag-retrieval-adversarial.yaml` (NOISE-01).
- `tests/stale-documents.test.mjs`.

## Staged defect
Replace `documents.filter(isEligible)` with `documents` in `src/retriever.mjs`. The unit tests and STALE-01 / RAG-01 fail because `returns-v1` is selected. Restore the filter.

## Known limit
NOISE-01 fails by design: the lexical ranker puts `returns-noise-v1` first. This is a ranking problem, not an eligibility problem. Do not edit labels or hardcode the query to hide it.

## Layers
Eligibility (metadata) -> ranking (query/tokens/scores) -> generation (grounding). Find the first failed boundary.
