# Module 2 quiz: answers and explanations

Do not read this before you have tried the [questions](quiz.md).

1. **b.** Unresolved variables create a prompt nobody intended, so a failure would be a setup error mistaken for model behaviour
   Unresolved variables produce a prompt that was never intended, so a failure would be a setup error mistaken for model behaviour.

2. **c.** The holdout estimates behaviour on cases you did not tune against; change it only as a new version with a written rationale
   The holdout estimates how the prompt behaves on cases you did not tune against. Change it only with a new version and written rationale, never after inspecting model results to make a result look better.

3. **a.** Provider and settings, dataset, assertions and repeat count; only the variable under test differs
   Provider and its settings, dataset, assertions and repeat count; only the one variable under test differs.

4. **b.** Promptfoo served cached responses; use --no-cache for fresh samples
   Promptfoo served cached responses. Use `--no-cache`.

5. **c.** 120
   2 x 3 x 4 x 5 = 120.

6. **a.** It removes one source of sampling variation only; hardware, builds, batching and servers can still change output
   It removes one source of sampling variation only; hardware, model builds, batching and servers can still change the output, and a replay can look identical when it was cached.

7. **b.** A changed model or settings, a changed dataset or assertion, a cache replay, or run-to-run variation on a borderline case
   Changed model or settings, changed dataset or assertion, cache replay, run-to-run variation on a borderline case, an unrelated sentence shifting a small model.

8. **a.** A router can choose a different backend model between calls
   A router can choose a different backend model between calls.

9. **a.** At least one assertion failed or a provider error occurred; read failureReason to tell which
   At least one assertion failed (or a provider error occurred); inspect `failureReason` to tell them apart.

10. **c.** So the evidence trail stays intact and any claim can be traced to the run that supports it
   So the evidence trail stays intact and any later claim can be traced to the exact run that supports it.

## Scoring guide

9-10: ready for the next module. 6-8: reread the lecture pages for the questions you missed. 0-5: repeat the module lab.
