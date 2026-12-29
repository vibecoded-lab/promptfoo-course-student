# Exercise 3.2: a fluent answer with the wrong action

1. Add a candidate to `datasets/business-candidates.yaml` for a damaged item whose answer text is polite and correct, but whose `action` is `abstain`. Set `expected_action: request_human_review` and `expected_return_days: none`.
2. Run `configs/javascript-fixtures.yaml` and confirm it fails with an `action is abstain, expected request_human_review` reason.
3. Add the same row to `tests/business-rules.test.mjs` and run `npm test`.
4. Do not make the assertion require 30 days for every case.
