# Exercise 2.1: rename the variable consistently

Start from `lecture-2.1-end`. Terminal: Git Bash.

1. Copy `promptfooconfig.yaml` to `configs/lab-2.1.yaml`.
2. In the copy, change **only** the placeholder `{{question}}` to `{{customer_message}}`. Run:
   ```bash
   node scripts/check-vars.mjs --config configs/lab-2.1.yaml; echo "exit code: $?"
   ```
   Predict the exit code first.
3. Now rename the variable consistently in both places (`question` -> `customer_message` in the template and in every case). Rerun the checker, then the eval:
   ```bash
   npx --no-install promptfoo eval -c configs/lab-2.1.yaml --no-cache --no-share --max-concurrency 1 -o reports/lab-2.1.json
   echo "exit code: $?"
   ```
4. Answer in `exercises/2.1/answer.md`: why is changing only one occurrence a defect, even when the eval still passes?

Hint for step 4: look at the rendered prompt in the JSON report (`results.results[0].prompt.raw`).
