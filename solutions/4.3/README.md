# Solution 4.3

Candidate (add to `datasets/rag-candidates.yaml`):

```yaml
- description: C5 valid citation, two weeks
  vars:
    question: Can I return an unopened item within 30 days?
    candidate: '{"answer": "Items can be returned within two weeks of delivery.", "citations": ["returns-v2"], "abstained": false}'
    forbidden_claims: two weeks,14 days
```

The deterministic schema and citation checks pass because `returns-v2` was retrieved. Whether the rubric fails it is an observation, not a prediction: record what you see in two runs. Adding `forbidden_claims` makes the exact failure deterministic: the grounding assertion fails with `forbidden claim in answer`. Keep the rubric as it was.

A judge can compare wording with the evidence shown to it; it cannot prove the answer is right for the customer, and it can be inconsistent between runs. The forbidden phrase only guards this one known failure.
