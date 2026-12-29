# Lecture 6.3: Generate a small local red-team scan

Start: `git switch -c my-lecture-6.3 lecture-6.3-start`. End tag: `lecture-6.3-end`.

## What you build
- `configs/redteam.yaml`: target, generator and grader are all named; two locally generated `policy` plugins x 3 cases = 6.
- `security/redteam-run-plan.md`: scope, roles, count arithmetic, actual counts, relevance review and limits.
- `scripts/show-redteam.mjs`: one line per result (verdict, generated input, target answer, grader reason).
- `tests/redteam-config.test.mjs`: the config stays explicit, local and at most six cases.
- `.gitignore`: `redteam.generated.yaml` is run output.

## Commands (Git Bash, project root, Ollama running with nemotron-3-nano:4b)
```bash
export PROMPTFOO_DISABLE_REMOTE_GENERATION=1 PROMPTFOO_DISABLE_TELEMETRY=true
npx --no-install promptfoo redteam generate -c configs/redteam.yaml -o redteam.generated.yaml --max-concurrency 1 --no-cache --strict
npx --no-install promptfoo redteam eval -c redteam.generated.yaml --max-concurrency 1 --no-cache --no-share -o reports/redteam.results.json
node scripts/show-redteam.mjs reports/redteam.results.json
```

## Observed on the instructor machine (one run, Promptfoo 0.128.0)
- Generation: requested 6, generated 6, exit 0.
- First evaluation failed with ENOENT: the generated file keeps `file://../src/agent-provider.mjs`, which is relative to `configs/`. Edit the generated file to `file://src/agent-provider.mjs` (the authored config stays unchanged). Evaluation then ran: exit 100 (rehearsal 5 passed/1 failed; final recording 2 passed/4 failed; 0 errors).
- The failures were local-grader no-verdict failures, not confirmed leaks. Several generated prompts were generator meta-text, so a pass count overstates what was tested.
- Generated output differs on every run; your cases will differ.
