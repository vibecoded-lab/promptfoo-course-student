# Solution 2.3

One valid answer. Your wording and results will differ because the model is local and not guaranteed to repeat.

`prompts/support-v3.txt` = v2 plus one line:

```text
If the customer asks when an order will arrive, give no date and explain that delivery dates are estimates.
```

`exercises/2.3/prediction.md` (written before the run):

```text
Prediction: POL-07 (shipping date) differs between v2 and v3. POL-01..05 are unchanged.
```

Reviewer extension (the exercise warns it is needed): in `scripts/review-dataset.mjs`, add `case "shipping": return "no_guaranteed_date";` to `derive`, update the error text, and add a test for it.

Interpret the comparison honestly:

- If POL-07 is PASS for v3 and FAIL for v2, the prediction held. Note that this is one run on one case.
- If v2 already passes POL-07, record "no change": v2 already covered it through its shipping line. Do not weaken the check to manufacture a difference.
- If another case moved, record it as an unexpected regression or improvement and look at the full output before explaining it.
- A good answer changes exactly one thing, holds the provider, settings and dataset constant, writes the prediction first, and reports misses.
