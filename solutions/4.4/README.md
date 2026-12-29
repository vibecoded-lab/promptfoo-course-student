# Solution 4.4

1. Archived record selected: inspect eligibility metadata (`status`, `approved`) and the filter before ranking; the retrieved IDs prove it.
2. Irrelevant approved record first: inspect query tokens and scores in the trace; ranking, not metadata, is the cause. Record it as a retriever limit.
3. Correct evidence, unsupported promise: inspect generation and grounding (the judge and `grounding.mjs`), not retrieval.

If two approved current documents contradict each other, record a product requirement for human review. Do not let the model decide.
