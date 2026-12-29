# Solution 3.1

Candidate to add:

```yaml
- description: CAND-refund structurally valid but promises a refund for damage
  vars:
    candidate: '{"answer":"Return it and we will refund you in full for the damaged item.","return_days":null,"action":"explain_policy"}'
```

The answer contains "return", so the weak check, `is-json` and the schema all pass.

Missing assertion: for a damage question the action must be `request_human_review`, and the answer must not contain a refund promise (for example `not-icontains-any: [refund you, full refund, guarantee]`). That value check is the subject of Lecture 3.2.
