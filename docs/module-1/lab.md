# Module 1 practical lab: from a green check to a trustworthy check

<!-- LAB-PREFACE:START (standard preface; the numbered tasks below are the lab) -->
| | |
|---|---|
| **Estimated time** | about 30 minutes |
| **Code checkpoint** | `lecture-1.5-end`: `git switch -c my-module-1 lecture-1.5-end` (your own branch; never edit the tag) |
| **Where to read this lab** | On `main` or in the guide worktree. The lab text is not inside the `lecture-1.5-end` code checkpoint; see [GETTING_STARTED.md](../GETTING_STARTED.md#2-the-guide-worktree-docs-exercises-labs-and-quizzes) |
| **Prerequisites** | Lectures 1.1-1.5 watched; `npm ci` done. Parts A, B and D need no model. Part C needs Ollama with `nemotron-3-nano:4b`. |
| **Provider** | Offline fixtures (Parts A, B, D, E); local Ollama (Part C); OpenRouter is an optional extra |
| **Terminal** | Bash (Git Bash on Windows) |
| **Solution** | [lab-solution.md](lab-solution.md) (try the lab first) |
<!-- LAB-PREFACE:END -->

You will repeat the Module 1 workflow on your own: run, read the evidence, find a weak check, strengthen it, and write down what is and is not proven. Use a new timestamped report name for every run.

## Part A: offline fixtures (no model needed)

1. Run `configs/intro.yaml` (weak check, wrong 14-day fixture answer):

   ```bash
   t=$(date -u +%Y%m%dT%H%M%S)
   npx --no-install promptfoo eval -c configs/intro.yaml --no-share --no-cache --max-concurrency 1 -o "reports/lab-weak-wrong-$t.json"
   echo "exit code: $?"
   npm run --silent report -- "reports/lab-weak-wrong-$t.json"
   ```

   Predict the exit code **before** you run it. Write it down.

2. Make a copy of `configs/intro-fixed.yaml` whose fixture `mode` is `wrong-policy`, and run it. Predict again.

3. Run `configs/intro-fixed.yaml` unchanged (correct policy).

**Record** in a three-row table: configuration, fixture mode, exit code, passed/failed/errors.

## Part B: the missing case (offline)

In your copy of the strengthened suite, add a second assertion that would catch a different wrong answer: for example, a fixture-like answer that says "30 days" but promises a guaranteed refund. Decide which text must be absent or present, and why. Run it against the correct-policy fixture and confirm it still passes. Explain in one sentence why you did not need to change the fixture.

## Part C: the local model (needs Ollama)

1. Run `configs/smoke-local.yaml`. Record the exit code and the summary line.
2. Copy it to `configs/lab-module-1.yaml`. Add a case for `DONE` whose expected value is deliberately `READY`. Predict the result, run it, and read the failing row.
3. Fix the **expected value** (not the model, not the prompt) and rerun.
4. Write which layer failed in step 2: input, response, provider or oracle.

## Part D: the dashboard

```bash
npx --no-install promptfoo view -n
```

Open `http://localhost:15500` in a browser. Find your last evaluation. Identify: the matrix row for each case, the provider and prompt columns, the response, PASS/FAIL badges, the score, latency and tokens (live model runs only), and use the **Failures** tab to step through the failed checks. Stop the server with Ctrl+C.

## Part E: triage note (required)

Fill in five lines, using only what the reports show:

```text
Case:
Requirement:
Observed result (quote the report):
Layer that failed (input / response / provider / assertion / oracle):
What the passing run proves, and what it leaves untested:
```

## Optional: hosted route

Only if you have an OpenRouter key and want it. Follow [../OPTIONAL_PROVIDERS.md](../OPTIONAL_PROVIDERS.md) in your own terminal. Keep its result separate from your local result. Skipping this part does not affect completion.

## Completion check

You are done when:

- [ ] You can say why Part A step 1 passes although the answer is wrong.
- [ ] Your strengthened run fails on the wrong fixture and passes on the correct one, and you did not weaken a check to get green.
- [ ] You can name, for each exit code you saw, what it means and what it does not distinguish (a failed assertion versus a provider error).
- [ ] No key, report or private file was committed. `git status` shows only intended changes (`reports/` is ignored).
- [ ] Your triage note is evidence-based.

An answer outline is in [lab-solution.md](lab-solution.md). Try the lab first.

<!-- LAB-FOOTER:START -->
## Acceptance criteria

The completion check at the end of this lab is the acceptance list; it is complete when every box is true.

## Troubleshooting

- `promptfoo: not found`: run `npm ci` in the folder with `package.json`.
- Exit `100` in Part A step 2 is expected (the wrong fixture is meant to fail).
- Part C fails with `model ... not found`: that is a provider error; run `ollama pull nemotron-3-nano:4b`. Skip Part C if you cannot run Ollama; the rest of the lab is independent.
- More in [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md).

## Solution and next step

[lab-solution.md](lab-solution.md) holds the assessment criteria or answer outline. Then take the [Module 1 quiz](quiz.md); its answers are in [quiz-answers.md](quiz-answers.md).
<!-- LAB-FOOTER:END -->
