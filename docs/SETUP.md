# Zero-cost lab setup (Module 1)

Everything in Module 1 runs **without a paid account**. The core path uses Node.js, Promptfoo, offline fixtures and one local model served by Ollama. A hosted route is optional ([OPTIONAL_PROVIDERS.md](OPTIONAL_PROVIDERS.md)).

Commands are **Bash**. On Windows, use **Git Bash** in the VS Code integrated terminal: open the terminal profile menu, choose *Git Bash*, and, if you like, *Set as default profile*. Open a fresh terminal to confirm that the prompt shows `MINGW64`. On Windows the project path in Git Bash looks like `/d/Projects/...`. Lectures 1.1 and 1.2 were recorded with PowerShell; their instructions are unchanged.

## 1. Pick the path that matches your goal

| Goal | What you need |
|---|---|
| Follow along offline (fixtures, reports, unit tests) | Git, Node.js 24 LTS, `npm ci` |
| Also run a real model locally (Lectures 1.3 and 1.5, one case in 1.4) | the above, plus Ollama and `nemotron-3-nano:4b` |
| Also try a hosted free model (optional, Lecture 1.4) | an OpenRouter account and key |

## 2. Node.js, Git and the project

| Item | Version used in the course |
|---|---|
| Node.js | 24 LTS (24.24.0 tested). Promptfoo 0.128.0 also supports 22.22.2+ and 26+ |
| npm | 11.x (11.21.3 tested) |
| Promptfoo | 0.128.0, project-local, pinned by `package-lock.json` |

```bash
node --version
npm --version
git clone https://github.com/vibecoded-lab/promptfoo-course-student.git
cd promptfoo-course-student
npm ci                                    # exact locked versions
npx --no-install promptfoo --version     # 0.128.0
npm test                                  # offline unit tests
npm run preflight                         # checks Node, npm, Promptfoo
```

Use `npm ci`, not `npm install`. The repository is private while the course is being prepared; use the access you were given. Use `npx --no-install` so a missing local install fails loudly instead of downloading something.

## 3. First offline run (no model, no network)

```bash
report="reports/setup-check-$(date -u +%Y%m%dT%H%M%S).json"
npx --no-install promptfoo eval -c configs/intro.yaml --no-share --no-cache --max-concurrency 1 -o "$report"
echo "exit code: $?"
npm run --silent report -- "$report"
```

Expected: exit code `0`, `passed=1 failed=0 errors=0`. This is the **weak** check from Lecture 1.5 passing on a deliberately wrong fixture answer. Lecture 1.5 explains why that is a problem. The `reports/` folder is created by Promptfoo and ignored by Git.

Promptfoo exit codes: `0` all tests passed; `100` the run finished but at least one test failed (or a provider returned an error); anything else is a tool error.

## 4. Local model with Ollama (Lectures 1.3 and 1.5)

1. Install Ollama from <https://ollama.com/download> and start it. On Windows it runs in the background and serves `http://127.0.0.1:11434`.
2. Pull the course model (about 2.8 GB). It was verified with Ollama 0.40.26:

```bash
ollama --version
ollama pull nemotron-3-nano:4b
ollama list                                   # nemotron-3-nano:4b must appear
curl -s http://127.0.0.1:11434/api/tags | head -c 300; echo
npm run check:ollama
```

3. Run the baseline:

```bash
local_report="reports/smoke-local-$(date -u +%Y%m%dT%H%M%S%N).json"
npx --no-install promptfoo eval -c configs/smoke-local.yaml --no-share --no-cache --max-concurrency 1 -o "$local_report"
local_exit_code=$?
printf 'Exit code: %s\nReport: %s\n' "$local_exit_code" "$local_report"
npm run --silent report -- "$local_report"
```

Expected on the verified machine: exit code `0`, three passed. Live model output can differ on your computer; `temperature: 0` reduces one source of variation, it does not guarantee identical text. The model prints a short "Thinking" preamble before its answer, and the `contains` checks tolerate that. That is a known limit of such a loose check, not a bug in your setup.

Model too slow, or not enough memory? Keep the offline path and read the recorded reports in the lecture pages. If you use another small model, your results are not comparable to the course's, and the lecture pages will not match your output.

## 5. Optional hosted route

See [OPTIONAL_PROVIDERS.md](OPTIONAL_PROVIDERS.md). It is never required, and the course never falls back to a paid model.

## 6. Where things are

| Path | Purpose |
|---|---|
| `configs/` | Promptfoo configurations (`intro.yaml`, `intro-fixed.yaml`, `smoke-local.yaml`, `smoke-cloud.yaml`) |
| `src/fixture-provider.mjs` | Offline fixture provider with `wrong-policy` and `correct-policy` modes. Test data, not a model |
| `scripts/` | Preflight, Ollama check, report summary |
| `docs/lecture-1.x.md` | One page per lecture |
| `exercises/`, `solutions/` | Exercises and answer keys per lecture |
| `docs/module-1/` | Module 1 lab and quiz |
| `reports/` | Your run output (ignored by Git) |

Checkpoints are Git tags: see the README for the list and how to switch between them.

## 7. Secrets

No API key belongs in YAML, in a command argument, in a report, in a chat or in Git. `.env` files are ignored. Keys, when you use them, live in environment variables you set privately. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) if something fails.

## 8. Official references

- Node.js: <https://nodejs.org/>
- Promptfoo: <https://www.promptfoo.dev/docs/intro/>
- Ollama: <https://ollama.com/> and <https://docs.ollama.com/>
- OpenRouter: <https://openrouter.ai/docs>

## Per-module requirements

Module-completion tags: `module-1-complete`, `module-2-complete`, `module-3-complete`, `module-4-complete`, `module-5-complete`, `module-6-complete`, `module-7-complete`. Module 2 also needs `ollama pull llama3.2:1b` (about 1.3 GB) from Lecture 2.4. Practice material per module is linked in the tables above; capstone brief [capstone.md](capstone.md). Module 7 adds GitHub Actions: `quality.yml` runs on pull requests without a model or secret; `live-evaluation.yml` is manual, installs Ollama on the runner and was run once on GitHub on 2026-12-30 (run 52731314134, all steps succeeded). Module 3 needs Python 3 on your path for Lecture 3.3 (`npm run test:python`). Module 4 retrieval lectures (4.1, 4.2, 4.4 retrieval) are deterministic; Lectures 4.3-4.5 live parts need Ollama with `nemotron-3-nano:4b` (from Module 2). Module 5 adds the MCP SDK (locked; `npm ci` installs it); the MCP server and offline agent tests need no model, while the live agent cases in 5.3-5.5 need Ollama with `nemotron-3-nano:4b`. Module 6 is a controlled security exercise on the fictional classroom app only; its deterministic rules and the labelled fixtures run offline, while generation and live retests need Ollama with `nemotron-3-nano:4b`. Red-team output is a set of candidates, never proof.
