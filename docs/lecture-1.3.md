# Lecture 1.3: Run Ollama and your first evaluation

**Format:** hands-on. The video connects Promptfoo to a local Ollama model, runs two small cases and separates a provider error from an assertion result. No hosted model and no API key.

## Learning objective

Connect a local Ollama model to Promptfoo and tell apart *"the request never produced an answer"* (provider error) from *"an answer exists but a check failed"* (assertion failure).

## Required starting checkpoint

`lecture-1.3-start`: the finished Lecture 1.2 project (`package.json`, lock file, preflight, Promptfoo 0.128.0 installed with `npm ci`).

```bash
git checkout lecture-1.3-start
npm ci
```

You also need Ollama and one model. The course default is `nemotron-3-nano:4b` (about 2.8 GB):

```bash
ollama --version
ollama pull nemotron-3-nano:4b      # first time only; large download
ollama list
```

Ollama is a native application (install it from <https://ollama.com/download>). It is not an npm package. If your computer cannot run this model, use a smaller model from your own `ollama list` and put that exact tag in the config; the lecture's checks still apply.

Versions in the video: Ollama 0.40.26, model `nemotron-3-nano:4b` (digest `d94b6dfae26d`), Promptfoo 0.128.0, Node.js 24.24.0.

## Files introduced or changed

| File | Role |
|---|---|
| `configs/smoke-local.yaml` | One prompt, one local provider, two cases (`READY`, `HELLO`) with `contains` checks |
| `promptfooconfig.yaml` | The default configuration: the same local route |
| `scripts/check-ollama.mjs` | Supplied helper: reads the loopback Ollama API and records the Ollama version and model identity |
| `tests/check-ollama.test.mjs` | Unit tests for that helper's logic |
| `versions.lock.json` | Now also records `ollama` and the model identity |
| `exercises/1.3/` | Your exercise (end checkpoint) |
| `reports/` | Your run output. Git ignores it; regenerate it with the commands below |

## Terminal: Git Bash

From this lecture on, every command is written for **Bash**. On Windows use **Git Bash** in the VS Code integrated terminal: open the terminal (<kbd>Ctrl</kbd>+<kbd>`</kbd>), open the arrow next to **+**, choose **Select Default Profile**, pick **Git Bash**, then open a fresh terminal. The tab should say "Git Bash". Git Bash uses the Windows Node.js, npm and Ollama. In Git Bash a path like `D:\Projects\x` is `/d/Projects/x`. On macOS and Linux, the system terminal already runs Bash or a compatible shell.

## Commands

Run from the repository root.

```bash
ollama --version
curl -s http://127.0.0.1:11434/api/version     # the local API answers on the loopback address
ollama list
npm run check:ollama -- --record               # writes the versions into versions.lock.json

mkdir -p reports
local_report="reports/smoke-local-$(date -u +%Y%m%dT%H%M%S%N).json"
npx --no-install promptfoo eval -c configs/smoke-local.yaml --no-share --no-cache --max-concurrency 1 -o "$local_report"
local_exit_code=$?
printf 'Exit code: %s\nReport: %s\n' "$local_exit_code" "$local_report"
npm run --silent report -- "$local_report"     # one line per test: PASS / FAIL / ERROR and the answer
```

Each run gets its own report name, so earlier evidence is never overwritten.

### Intentional failure: a model that is not installed

Copy the config, change only the model tag to `nemotron-3-nano-missing:4b`, run it, then **delete the copy** and rerun the real config:

```bash
cp configs/smoke-local.yaml configs/smoke-local-missing-model.yaml
# edit the copy: id: ollama:chat:nemotron-3-nano-missing:4b
npx --no-install promptfoo eval -c configs/smoke-local-missing-model.yaml --no-share --no-cache --max-concurrency 1 -o reports/missing-model.json
echo "exit code: $?"
npm run --silent report -- reports/missing-model.json
rm configs/smoke-local-missing-model.yaml
```

## Expected behaviour

- Baseline run: exit code `0`; `2 passed, 0 failed, 0 errors`. Each row has a real model answer.
- **Read the answers.** This model prints its reasoning (`Thinking: ...`) before the final word. `contains: READY` passes partly because `READY` also appears inside that reasoning. A green row means the limited smoke condition passed. It does not mean the model followed "nothing else", and it says nothing about TechMart policy.
- Latency is one observation on one machine (the video shows about 6 s for the first request, which loads the model, and under 1 s for the next). It is not a benchmark.
- `temperature: 0` reduces one source of variation. Answers can still differ between machines, versions and runs.

### Intentional failure (not an unexpected error)

The missing-model run exits non-zero and reports **errors**, not failed assertions: the provider returned an error (the model was not found), so there is no answer to grade. Fix the model tag; do not change the assertion.

## Student exercise

Add a third case with `word: DONE` and **one objective check**. Then write two sentences: what your check establishes, and what it cannot establish. Start from `configs/smoke-local.yaml`; the checker only inspects structure:

```bash
npm run check:exercise-1.3                       # exit 0 when READY, HELLO and a checked DONE case exist
```

## Acceptance criteria

1. READY and HELLO cases are kept; a DONE case has at least one assertion.
2. Only a local `ollama:chat:` provider is used; no model grader and no hosted provider.
3. You ran the config and inspected the real DONE answer.
4. Your two sentences name a false-positive limit (for example "the word can appear in the reasoning text").

## Solution checkpoint

`lecture-1.3-solution` adds `solutions/1.3/smoke-local.yaml`. Open it only after trying. Note that its check is stronger than `contains`, but still limited.

## Common errors

| Symptom | Likely layer | What to do |
|---|---|---|
| `connect ECONNREFUSED 127.0.0.1:11434` | Ollama service not running | Start the Ollama app, then `curl.exe http://127.0.0.1:11434/api/version` |
| `model "..." not found` | Wrong or missing model tag | Compare with `ollama list`; `ollama pull <tag>` |
| Very slow first answer | Model loading into memory | Wait; later requests are faster. Close other heavy applications |
| Out of memory | Model too large for this computer | Use a smaller model tag you have installed |
| `Invalid regex pattern` | Assertion syntax | Promptfoo uses JavaScript regex; inline flags such as `(?m)` are not supported |

## Official documentation

- Promptfoo Ollama provider: <https://www.promptfoo.dev/docs/providers/ollama/>
- Ollama quickstart: <https://docs.ollama.com/quickstart>
