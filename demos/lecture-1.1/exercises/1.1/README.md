# Exercise 1.1: make the check strong enough

**Starting checkpoint:** `lecture-1.1-end`. Do not look at `solutions/` until you have tried it.

## Task

`exercise.yaml` runs the same question against two fixture answers (no model is called):

- `fixture-wrong-policy`: says 14 days (deliberately wrong).
- `fixture-correct-policy`: says 30 days (the TechMart policy).

The starter check, `contains: return`, passes for both. Edit the `assert:` list so that:

1. the wrong-policy answer **fails**,
2. the correct-policy answer **passes**,
3. you only use deterministic assertions (no model grader).

## Validate

```bash
npm run check:exercise-1.1
```

- Before your change the checker reports `EXERCISE NOT YET PASSING` and exits 1. **That is the intended starting failure**, not a setup error.
- Success prints `EXERCISE PASSED` and exits 0.
- `INFRASTRUCTURE ERROR` (exit 2) means Promptfoo itself did not run; run `npm ci` and retry.

## Acceptance criteria

- Wrong answer detected, correct answer accepted.
- You can explain why `contains: return` alone is a weak oracle.
- You changed only `exercise.yaml`.

## Solution

Checkpoint `lecture-1.1-solution` (`git checkout lecture-1.1-solution`, file `solutions/1.1/exercise.yaml`).
