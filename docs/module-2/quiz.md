# Module 2 quiz

Ten multiple-choice questions, one correct answer each. Attempt them before opening [quiz-answers.md](quiz-answers.md). The questions follow the lectures and the module lab; every answer is explained there.

1. Why must the variable checker run before an evaluation?
   - a) It makes the model respond faster
   - b) Unresolved variables create a prompt nobody intended, so a failure would be a setup error mistaken for model behaviour
   - c) Promptfoo refuses to start without it

2. Why are development and holdout datasets kept separate, and when may a holdout be edited?
   - a) The holdout speeds up the run and may be edited whenever a result looks bad
   - b) The holdout is the same file as the development set
   - c) The holdout estimates behaviour on cases you did not tune against; change it only as a new version with a written rationale

3. In a prompt comparison, which things must stay the same?
   - a) Provider and settings, dataset, assertions and repeat count; only the variable under test differs
   - b) Only the dataset
   - c) Nothing, because models vary anyway

4. A second run of the same command finishes in under a second. What probably happened, and what flag gives fresh samples?
   - a) The model got faster; use --repeat
   - b) Promptfoo served cached responses; use --no-cache for fresh samples
   - c) Assertions were skipped; use --force

5. 2 prompts x 3 models x 4 cases x 5 repeats = how many target calls (no graders)?
   - a) 24
   - b) 30
   - c) 120

6. Why does `temperature: 0` not guarantee identical answers?
   - a) It removes one source of sampling variation only; hardware, builds, batching and servers can still change output
   - b) Ollama ignores it
   - c) It only affects the first token

7. A candidate fails a case the baseline passed. List two causes other than "the application regressed".
   - a) Only a bug in the assertion library
   - b) A changed model or settings, a changed dataset or assertion, a cache replay, or run-to-run variation on a borderline case
   - c) None: any case the baseline passed that now fails is a real application regression

8. Why is `openrouter/free` not a fixed model identity?
   - a) A router can choose a different backend model between calls
   - b) It is a paid model
   - c) It always maps to the cheapest model of one vendor

9. What does exit code 100 from `promptfoo eval` mean, and is it an infrastructure failure?
   - a) At least one assertion failed or a provider error occurred; read failureReason to tell which
   - b) An infrastructure failure only
   - c) The installation is broken

10. Why keep baseline, candidate and repaired reports as separate files?
   - a) To save disk space
   - b) Promptfoo cannot overwrite reports
   - c) So the evidence trail stays intact and any claim can be traced to the run that supports it

