# Solution 1.5

## Part 1

Appended test (the failing version expects `READY` for `word: DONE`; the fixed version expects `DONE`):

```yaml
  - description: Third baseline case (lab)
    prompts: [word]
    vars:
      word: DONE
    assert:
      - type: contains
        value: DONE
```

Observed on the reference machine (live Ollama output; yours may differ in wording):

- Expected `READY`: 3 passed, 1 failed, exit 100. The DONE row shows the model answering DONE while the check wanted READY.
- Expected `DONE`: 4 passed, exit 0.

The input did not change; the oracle did. The first failure was a wrong expectation, not a bad model answer.

## Part 2: triage note (example)

- Requirement: the model replies with the word it is asked for.
- Rendered input: `Reply with the single word DONE and nothing else.`
- Response: a short reasoning preamble followed by DONE.
- Assertion result: `Expected output to contain "READY"` failed.
- Layer that failed: oracle (the expected value was copied and not updated).
- What the passing run proves: the response contains DONE.
- What remains untested: that DONE is the only content (the model prints a preamble, so `contains` is loose), repeatability across runs, and any policy behavior.
