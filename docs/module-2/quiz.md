# Module 2 quiz

1. Why must the variable checker run before an evaluation?
2. Why are development and holdout datasets kept separate, and when may a holdout be edited?
3. In a prompt comparison, which things must stay the same?
4. A second run of the same command finishes in under a second. What probably happened, and what flag gives fresh samples?
5. 2 prompts x 3 models x 4 cases x 5 repeats = how many target calls (no graders)?
6. Why does `temperature: 0` not guarantee identical answers?
7. A candidate fails a case the baseline passed. List two causes other than "the application regressed".
8. Why is `openrouter/free` not a fixed model identity?
9. What does exit code 100 from `promptfoo eval` mean, and is it an infrastructure failure?
10. Why keep baseline, candidate and repaired reports as separate files?

## Answers
1. Unresolved variables produce a prompt that was never intended, so a failure would be a setup error mistaken for model behaviour.
2. The holdout estimates how the prompt behaves on cases you did not tune against. Change it only with a new version and written rationale, never after inspecting model results to make a result look better.
3. Provider and its settings, dataset, assertions and repeat count; only the one variable under test differs.
4. Promptfoo served cached responses. Use `--no-cache`.
5. 2 x 3 x 4 x 5 = 120.
6. It removes one source of sampling variation only; hardware, model builds, batching and servers can still change the output, and a replay can look identical when it was cached.
7. Changed model or settings, changed dataset or assertion, cache replay, run-to-run variation on a borderline case, an unrelated sentence shifting a small model.
8. A router can choose a different backend model between calls.
9. At least one assertion failed (or a provider error occurred); inspect `failureReason` to tell them apart.
10. So the evidence trail stays intact and any later claim can be traced to the exact run that supports it.
