# Exercise 1.5: Fix your first failure

Start from `lecture-1.5-end`. Terminal: Git Bash. Requires Ollama and the Lecture 1.3 model.

## Part 1: input versus oracle

1. Copy `configs/smoke-local.yaml` to `configs/lab-1.5.yaml`.
2. Add a fourth test: copy the HELLO case, set `word: DONE`, and **leave the expected value at `READY`**.
3. Run it with a unique report and read the rows:

   ```bash
   r="reports/lab-1.5-$(date -u +%Y%m%dT%H%M%S%N).json"
   npx --no-install promptfoo eval -c configs/lab-1.5.yaml --no-share --no-cache --max-concurrency 1 -o "$r"
   echo "exit code: $?"
   npm run --silent report -- "$r"
   ```

4. Predict the result before you run. Then change the expected value to `DONE` and rerun.

## Part 2: triage note

Fill in `exercises/1.5/triage-note.md` for the first (failing) run. Use only what the report shows.

| Field | Your answer |
|---|---|
| Requirement | |
| Rendered input | |
| Response or provider error | |
| Assertion result | |
| Layer that failed (input / response / oracle / provider) | |
| What the passing run proves | |
| What remains untested | |

## Check yourself

- Did the exit code alone tell you which layer failed?
- Which part changed between the two runs: the input or the oracle?
