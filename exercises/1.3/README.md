# Exercise 1.3: a third case with one objective check

Starting point: the `lecture-1.3-end` checkpoint (`configs/smoke-local.yaml` with READY and HELLO).

1. Add a third test with `word: DONE` and **one** objective assertion.
2. Run it with the same command as the lecture (your own timestamped report path) and read the real answer.
3. Write two sentences in your notes: what your check establishes, and what it cannot establish.

Validate the structure (no model call):

```powershell
npm run check:exercise-1.3
```

This checker only inspects your YAML. The evidence is your real run. A "not empty" or `contains` check is acceptable for connectivity, as long as you say honestly that it is not evidence of correct policy answers.

Solution: checkpoint `lecture-1.3-solution`.
