# Exercise 4.1: find a paraphrase the retriever misses

Start from `lecture-4.1-end`.

1. Find a question that a human would answer from `returns-v2` but that shares no non-stopword token with it (for example one that avoids "return", "item", "days", "refund"...).
2. Run `npm run show:retrieval -- "<your question>"` and record the query tokens and result.
3. Add a test in a new file `tests/retriever-limits.test.mjs` that documents the miss: the expected relevant ID and the actual result. Do not hardcode the answer in `src/retriever.mjs`.
4. Write two sentences explaining why the baseline misses it and one separately evaluated improvement you could try.

Do not edit the frozen documents to make the query match.
