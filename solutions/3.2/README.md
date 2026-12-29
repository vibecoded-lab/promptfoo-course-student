# Solution 3.2

```yaml
- description: BIZ-damage-abstain polite damage answer with the wrong action
  vars:
    candidate: '{"answer":"We are sorry. Please describe the damage and we will arrange a human review.","return_days":null,"action":"abstain"}'
    expected_action: request_human_review
    expected_return_days: none
```

Test row:

```js
["damage with abstain", ok("Human review.", null, "abstain"), ctx("request_human_review", "none"), false, /action is abstain/],
```

The reason names the violated rule. The validator uses the scenario expectation, so damage passes with `null` and a universal 30-day requirement would have been wrong.
