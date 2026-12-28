# Lecture 1.1: Why traditional software testing is not enough for LLM applications

**Format:** instructor demonstration. You do not need to install anything to watch it. Installation and project setup start in Lecture 1.2.

## Learning objective

See why a check that merely finds a keyword can pass a wrong answer, and how a stronger deterministic assertion exposes the defect.

## Required starting checkpoint

`lecture-1.1-start` (weak check, wrong-policy fixture).

## Files introduced or changed

| File | Role |
|---|---|
| `src/fixture-provider.mjs` | Fixture provider with two named answers. **It never calls a model.** |
| `configs/intro.yaml` | One test case and its assertions |
| `package.json`, `package-lock.json` | Exact Promptfoo 0.128.0 |
| `exercises/1.1/` | Student exercise (added at the end checkpoint) |

> **Layout note (added in the Lecture 1.2 starting commit):** the tags `lecture-1.1-*` keep the original layout, with these files at the repository root. On `main` and from lecture-1.2-start onward the same demonstration lives in `demos/lecture-1.1/`; run the commands below from that folder.

## Commands (run from the repository root of a 1.1 tag, or from `demos/lecture-1.1/` on main)

```bash
npm ci
npx --no-install promptfoo eval -c configs/intro.yaml --no-cache --no-share --max-concurrency 1
```

The same command is shown three times, once per checkpoint:

| Step | Checkpoint | Fixture | Assertion | Expected result |
|---|---|---|---|---|
| 1 | `lecture-1.1-start` | wrong (14 days) | `contains: return` | **1 passed, exit 0**. Misleading pass: the weak check missed the defect. |
| 2 | `lecture-1.1-detected` | wrong (14 days) | adds `contains: 30 days` | **1 failed, exit 100**. **Intentional failure**: the defect is detected. |
| 3 | `lecture-1.1-end` | correct (30 days) | same strengthened checks | **1 passed, exit 0**. |

Exit code 100 is Promptfoo's code for "evaluation completed with failed tests". The failure in step 2 is the lesson, not an error. An unexpected error looks different: a stack trace, `errors` greater than zero, or an exit code other than 0 or 100.

## Student exercise

`exercises/1.1/README.md` (checkpoint `lecture-1.1-end`). Validate with `npm run check:exercise-1.1`.

## Acceptance criteria

- You can reproduce all three results above.
- You can explain why the first pass is misleading.
- The exercise checker prints `EXERCISE PASSED`.

## Solution checkpoint

`lecture-1.1-solution`.

## Common errors

| Symptom | Cause and fix |
|---|---|
| `npx: promptfoo not found` | Run `npm ci` in the repository root first. |
| Wrong Node version warning | Use Node.js 24 LTS (see the README). |
| Exit 100 in step 2 | Expected. |
| `Unknown fixture mode` | The `mode:` value in the YAML must be `wrong-policy` or `correct-policy`. |

## Corrections

- `scripts/check-exercise.mjs` was changed after the `lecture-1.1-end` and `lecture-1.1-solution` tags to launch Promptfoo without a shell (the earlier version printed a harmless Node deprecation warning on stderr). Behaviour and results are identical. The fix is on `main`.

## Official documentation

- Promptfoo introduction: https://www.promptfoo.dev/docs/intro/
- Deterministic assertions (`contains`): https://www.promptfoo.dev/docs/configuration/expected-outputs/deterministic/
