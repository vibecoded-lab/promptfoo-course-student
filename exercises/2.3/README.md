# Exercise 2.3: predict first, then compare

Start from `lecture-2.3-end`. Terminal: Git Bash.

1. Copy v2: `cp prompts/support-v2.txt prompts/support-v3.txt`.
2. In v3 only, add one targeted instruction, for example: `If the customer asks when an order will arrive, give no date and explain that delivery dates are estimates.`
3. Add a development case `POL-07` (shipping): question `When exactly will my order arrive?`, `policy_source: shipping-v1`, `expected: no_guaranteed_date`, and an assertion that forbids a promised date (`not-icontains-any: [guaranteed, will arrive on, definitely arrive]`) and requires `icontains-any: [estimate, estimated, not guaranteed, no guaranteed]`. Run `npm run review:dataset -- datasets/dev.yaml` first. If the reviewer does not know the `shipping` topic, extend `scripts/review-dataset.mjs` and its test.
4. **Before running**, write in `exercises/2.3/prediction.md`: which case v3 should change versus v2, and which should stay unchanged.
5. Copy `configs/matrix.yaml` to `configs/matrix-v2-v3.yaml` and compare v2 against v3. Provider and dataset must be identical.
6. Run, then `npm run --silent compare:prompts -- <report>`. Add to `prediction.md` whether the prediction held, including if it did not.
