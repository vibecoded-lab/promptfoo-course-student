# Solution 1.1

Checkpoint `lecture-1.1-solution`; file `demos/lecture-1.1/solutions/1.1/exercise.yaml`.

```yaml
assert:
  - type: contains
    value: return
  - type: contains
    value: 30 days
  - type: not-contains
    value: 14 days
```

Why: the required fact is the 30-day window, so the check asserts it. `not-contains: 14 days` documents the known wrong value. A fixture is not a model; this proves the check can fail, not that a model is correct.
