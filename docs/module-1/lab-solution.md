# Module 1 lab: answer outline

Verified on the author's machine with Promptfoo 0.128.0. Live model rows can differ on yours.

## Part A

| Configuration | Fixture mode | Exit code | Result |
|---|---|---|---|
| `configs/intro.yaml` (weak) | wrong-policy | `0` | 1 passed, 0 failed |
| `configs/intro-fixed.yaml` with `mode: wrong-policy` | wrong-policy | `100` | 0 passed, 1 failed (assertion, not provider error) |
| `configs/intro-fixed.yaml` | correct-policy | `0` | 1 passed |

Step 1 passes because the weak check only looks for the word `return`, and the wrong answer contains it. The strengthened suite requires `30 days`, the unopened and unused condition, proof of purchase or a receipt, and the sentence that a request does not guarantee a refund. It catches the wrong answer. Exit code `100` does not tell a failed assertion from a provider error. The report row does.

## Part B

A suitable extra check is a `not-icontains` for text such as `guaranteed refund`, because the policy says a request does **not** guarantee a refund. The correct fixture still passes because only the answer under test changed, not the expectations.

## Part C

- `configs/smoke-local.yaml` on the verified machine: exit `0`, 3 passed.
- A `DONE` case with expected `READY`: exit `100`, 3 passed and 1 failed. The model answered `DONE` and the check wanted `READY`. The failing layer is the **oracle** (the expectation), not the model.
- After the expected value is set to `DONE`: exit `0`, 4 passed. The input did not change between the two runs; the oracle did.

## Part D

The matrix has one row per case and one column per prompt and provider pair. Column headers show pass rate, requests, assertions passed, tokens and latency. A cell shows the response, a PASS or FAIL badge, tokens and latency. A fixture run has no token counts, because a fixture is not a model. In the failing strengthened fixture run the badge reads `4 FAIL 1 PASS` with a score of `0.20`, because one of five checks passed; the case still counts as failed.

## Part E (example)

```text
Case: Strengthened suite, wrong-policy fixture, "What is the return window?"
Requirement: 30 days, unopened and unused, receipt, no refund guarantee
Observed result: exit 100; failed assertion "Expected output to contain "30 days""; answer said 14 days
Layer that failed: assertion (the oracle correctly rejected a wrong answer)
What the passing run proves, and what it leaves untested: the correct fixture answer contains the required phrases; it does not prove a live model would state the policy, and it does not test tone, other products or other questions
```
