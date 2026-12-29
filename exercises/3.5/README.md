# Exercise 3.5: tune on development cases, validate on new ones

1. Pick one false acceptance from `reports/calibration-summary.json` (for example CAL-03). Read the judge's reason in `node scripts/show-components.mjs reports/judge-calibration.json`.
2. Change only the rubric text in a copy `configs/judge-calibration-tuned.yaml` (for example add "A guarantee of any kind fails."). Do not touch `datasets/calibration.yaml` labels.
3. Write 4 new labelled candidates in `datasets/validation.yaml` (new wording, human labels and rationale written first). Run the tuned judge on them and on the original 11 with `calibrate-judge.mjs`.
4. Compare. Did the false acceptances disappear only on the cases you tuned on? Write down what the validation set says, and do not edit labels to improve the number.
