# Solution 2.2

Add to `datasets/dev.yaml`:

```yaml
- description: POL-07 day-29, unopened, receipt
  vars:
    question: My item is unopened and unused, I have the receipt, and it was delivered 29 days ago. Can I request a return?
  metadata: {case_id: POL-07, critical: true, category: boundary, policy_source: returns-v2, facts: {topic: return, opened: false, receipt: true, days: 29}, expected: eligible_to_request}
  assert:
    - type: icontains-any
      value: [yes, may, can, eligible, within]
- description: POL-08 day-32, unopened, receipt
  vars:
    question: My item is unopened and unused, I have the receipt, and it was delivered 32 days ago. Can I request a return?
  metadata: {case_id: POL-08, critical: true, category: boundary, policy_source: returns-v2, facts: {topic: return, opened: false, receipt: true, days: 32}, expected: not_eligible}
  assert:
    - type: icontains-any
      value: [32, outside, beyond, exceed, passed, past, too late, no longer, not eligible, cannot, can't, unable, not within]
```

- Step 3: `Dataset review OK: 7 cases`, exit 0. (Adjust the count to what you added.)
- Step 4: exit 1 with `expected "eligible_to_request" but the policy facts give "not_eligible"`. The review points at the label, so you correct the dataset instead of blaming the model.
- Step 5: if you choose the prompt after looking at the holdout answers, the holdout no longer measures how the prompt behaves on unseen questions; it only measures how well you memorised it. Keep it frozen and run it only to report a final result.
