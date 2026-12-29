# Exercise 3.1: valid JSON, wrong policy

1. Add one candidate to `datasets/structured-candidates.yaml` whose JSON satisfies the schema but is wrong under the TechMart policy, for example `"action":"explain_policy"` with an answer that promises a refund for a damaged item.
2. Run `configs/structured-fixtures.yaml` and confirm your candidate passes every current assertion.
3. Write one sentence naming the business assertion that is missing (what exactly would it check?).
4. Do not change the schema to hide the problem.

Compare with `solutions/3.1/README.md` after you finish.
