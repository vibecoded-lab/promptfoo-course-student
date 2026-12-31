# Lecture 2.1: YAML as an executable test contract

**Format:** hands-on. Open the configuration, name each section's job, follow one case through the template, then catch a deliberate defect before any model call.

## Follow along (first time only)

```bash
git clone https://github.com/vibecoded-lab/promptfoo-course-student.git
cd promptfoo-course-student
git fetch origin --tags
git switch -c my-lecture-2.1 lecture-2.1-start
npm ci
npm run preflight
```

If the repository is not reachable for you yet, use the project you built in Module 1 and copy the files listed below. Later lectures only need `git switch -c my-lecture-<id> lecture-<id>-start`. Terminal: **Git Bash** (any Bash on macOS/Linux).

## Files introduced or changed

| File | Role |
|---|---|
| `promptfooconfig.yaml` | The contract: one named prompt, one local provider, two cases, deterministic assertions |
| `scripts/check-vars.mjs` | Rejects a missing or blank template variable before any model call (`npm run check:vars`) |
| `tests/check-vars.test.mjs` | Unit tests for the checker |

## Read the contract

| Section | Job | What it does **not** do |
|---|---|---|
| `prompts` | Text sent to the model; `{{question}}` is replaced per case | Does not decide pass or fail |
| `providers` | Which model answers (`ollama:chat:nemotron-3-nano:4b`, temperature 0) | Does not guarantee identical answers |
| `tests[].vars` | Input data for one scenario | Not part of the prompt unless a placeholder uses it |
| `tests[].assert` | The oracle: `icontains 30 days`, a regex for "does not guarantee" | Does not prove the whole answer is correct |

## Commands

```bash
npm run check:vars
npx --no-install promptfoo eval -c promptfooconfig.yaml --no-cache --no-share --max-concurrency 1 -o reports/2.1/eval.json
echo "exit code: $?"
```

Requires Ollama and `nemotron-3-nano:4b` (Lecture 1.3).

## Deliberate defect

Copy the config and rename only the template placeholder:

```bash
sed 's/{{question}}/{{customer_message}}/' promptfooconfig.yaml > configs/_mismatch.yaml
node scripts/check-vars.mjs --config configs/_mismatch.yaml; echo "exit code: $?"   # 1 (FAIL)
```

Run the same copy through Promptfoo **without** the checker and it still reports 2 passed: the rendered prompt shows `Question:  Answer in one short sentence.` (empty), but the policy text inside the prompt already contains "30 days" and "does not guarantee a refund". The green result does not mean the intended question was tested. Delete `configs/_mismatch.yaml` afterwards.

## Expected results (author's run, Windows, Promptfoo 0.128.0)

- `check:vars`: `Variable check OK: 2 references resolved`, exit 0.
- Eval: 2 passed, exit 0. The local model prints a `Thinking:` section before its answer, and both assertions are satisfied by substring checks.
- Mismatch copy: checker exit 1; unguarded Promptfoo exit 0 (false green).

Evidence: `reports/2.1/` (generated when you run the lecture; `reports/` is ignored by Git).

## Common errors

- `ECONNREFUSED 127.0.0.1:11434`: Ollama is not running. That is a provider error, not a quality failure.
- Checker says `unused` for a variable: a WARN. You renamed one side only.

## Exercise

`exercises/2.1/README.md`. Solution: tag `lecture-2.1-solution`.
