# Lecture 7.3: Opt-in model jobs and safe secrets

Start: `git switch -c my-lecture-7.3 lecture-7.3-start`. End tag: `lecture-7.3-end`.

## What you build
- `.github/workflows/live-evaluation.yml`: manual (`workflow_dispatch`) only, `permissions: contents: read`, one concurrent run, 45-minute timeout, runs only from `main`. It installs Ollama with the official script, starts it on the runner, waits (bounded) for the service, pulls `nemotron-3-nano:4b`, verifies the model, records candidate metadata, runs the release suite, normalizes the export and applies the live release gate. Reports are uploaded with `if: always()`.
- `scripts/wait-ollama.mjs`: bounded readiness check with two failure categories, `service_unreachable` and `model_missing`. Exit 0 ready, 1 not ready, 2 bad arguments.
- `tests/wait-ollama.test.mjs` and extra policy tests in `tests/workflow.test.mjs`.

## Commands (Git Bash, project root)
```bash
node scripts/wait-ollama.mjs --model nemotron-3-nano:4b --timeout 5
node scripts/wait-ollama.mjs --model nemotron-3-nano:4b --timeout 4 --base-url http://127.0.0.1:11999   # nothing listens: exit 1
node --test tests/wait-ollama.test.mjs tests/workflow.test.mjs
```

## What the evidence supports
The workflow is checked here by policy tests and by running its commands locally. It has not been run on a GitHub-hosted runner by this course material: the Ollama install and a 4B-model pull on a hosted runner are untested, and the runner may be slow or short on disk. A first manual run is the real test; treat its result, not this file, as evidence. The secret-free design means there is no credential to protect in this workflow. The optional cloud route is not implemented. If you add one, expose the key only to the single evaluation step, reject a paid fallback, and never run fork-controlled code with it.
