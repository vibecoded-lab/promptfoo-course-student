# Datasets

| File | Purpose | May be run while tuning prompts? |
|---|---|---|
| `dev.yaml` | Development set, 5 reviewed cases (POL-01..05) | Yes |
| `holdout.yaml` | Frozen paraphrases and combinations (HOLD-01..04) | **No.** Run only to report a result for a prompt you have already chosen |
| `fixtures/mislabeled.yaml` | Deliberately defective review fixture | Never as a real dataset |

## Version and change policy

- Datasets are versioned by Git. A change to a case's `expected` value must cite the policy rule (`policy_source`) in the commit message.
- Expected outcomes come from the supplied policy (`returns-v2`, `damage-v1`), never from a model response.
- Review before running: `node scripts/review-dataset.mjs datasets/dev.yaml`. It re-derives each expected outcome from the case facts.
- Holdout rule: do not edit a holdout case to make it pass. If a holdout case is wrong against the policy, fix it in a separate, documented commit and record that the holdout was revised.
- Elapsed days in these fictional examples are counted in calendar days from delivery; day 30 qualifies, day 31 does not. This is classroom data, not consumer-law advice.
