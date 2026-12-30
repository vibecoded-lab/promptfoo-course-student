# Exercise 1.1: make the check strong enough

The runnable exercise lives in the Lecture 1.1 demo project, `demos/lecture-1.1/` (tags `lecture-1.1-end` for the starting point and `lecture-1.1-solution` for the answer).

## Commands (Git Bash)

```bash
git switch -c my-lecture-1.1 lecture-1.1-end
cd demos/lecture-1.1
npm ci
npm run check:exercise-1.1      # starter: exit 1, "EXERCISE NOT YET PASSING" is the intended starting failure
```

Edit only `exercises/1.1/exercise.yaml` (inside `demos/lecture-1.1`). The starter check `contains: return` passes for both a wrong (14 days) and a correct (30 days) fixture answer. Change the `assert:` list so the wrong answer fails and the correct answer passes, using deterministic assertions only.

```bash
npm run check:exercise-1.1      # expected: EXERCISE PASSED, exit 0
```

Expected output after a correct change:

```
wrong-policy answer passed:   false  (expected: false)
correct-policy answer passed: true  (expected: true)
EXERCISE PASSED: the check detects the wrong policy and accepts the correct one.
```

## Acceptance criteria

- The wrong-policy answer fails and the correct-policy answer passes.
- Only deterministic assertions; no model grader and no model call (the answers are labelled fixtures).
- You can explain why `contains: return` alone is a weak oracle, and why `not-contains: 14 days` alone would also be weak.
- You changed only `exercise.yaml`.

Solution: `git checkout lecture-1.1-solution` and see `demos/lecture-1.1/solutions/1.1/exercise.yaml`.
