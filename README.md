# TechMart Support QA: Promptfoo course project

Student repository for the practical course on testing LLM applications with [Promptfoo](https://www.promptfoo.dev/). You build an evaluation suite, step by step, for the **fictional** TechMart customer-support assistant. All data is synthetic.

This repository grows lecture by lecture. Each lecture has Git tags for its start and end state, so you can begin from the same files the video begins with.

> **Status:** Modules 1-7 are available (Lectures 1.1-7.5); Lecture 1.2 is where you create your own project. Later lectures are added as they are published. License: [MIT](LICENSE), Copyright (c) 2026 Ankit Nigam.

## Learning objectives (whole course)

- Explain why exact-match tests are not enough for LLM output, and design layered checks.
- Write and strengthen Promptfoo configurations, with deterministic assertions first.
- Run evaluations against local models and offline fixtures; use cloud models only as explicit, optional extras.
- Interpret failures, errors and pass rates honestly; never average away a critical failure.
- Run the checks in CI without exposing credentials. The fast pull-request check (.github/workflows/quality.yml) runs deterministic and local integration tests only; it does not measure live model quality. Live evaluation is a separate, manual workflow (.github/workflows/live-evaluation.yml, run only from main): it installs and verifies Ollama on the GitHub runner itself, pulls nemotron-3-nano:4b, runs the release suite and applies the live release gate. It uses no secret. A cloud (OpenRouter) route is deliberately not included in this repository; add one only with reviewed code and a step-scoped secret, never through pull_request_target.

## Prerequisites

- Comfort with a terminal and basic JavaScript/YAML. From Lecture 1.3 the lessons use **Bash**; on Windows use **Git Bash** in the VS Code terminal (see [docs/lecture-1.3.md](docs/lecture-1.3.md#terminal-git-bash)). Lectures 1.1 and 1.2 were recorded with PowerShell and are unchanged.
- No paid account is required. The core course runs on local models and offline fixtures.

## Supported platforms and versions

| Item | Version |
|---|---|
| Operating systems | Windows 11, macOS, Linux (course author records on Windows) |
| Node.js | **24 LTS** (tested with 24.24.0). Promptfoo 0.128.0 also supports 22.22.2+ and 26+. |
| npm | 11.x (tested with 11.21.3) |
| Promptfoo | **0.128.0**, installed project-locally and pinned by `package-lock.json` |
| Git | any recent version |

## Install

```bash
git clone <repository-url> promptfoo-course-student
cd promptfoo-course-student
npm ci
npm run preflight
npx --no-install promptfoo --version   # 0.128.0
```

Use `npm ci` (not `npm install`) so you get exactly the locked versions. Keep the repository in any directory you like; nothing depends on a fixed path. The checkpoint `lecture-1.2-start` has no `package.json`: Lecture 1.2 creates it. The Lecture 1.1 demonstration has its own `package.json` in `demos/lecture-1.1/`.

## Module 1 resources

| Resource | Path |
|---|---|
| Zero-cost lab setup (Node, Promptfoo, Ollama, first runs) | [docs/SETUP.md](docs/SETUP.md) |
| Optional OpenRouter route and DeepSeek notes | [docs/OPTIONAL_PROVIDERS.md](docs/OPTIONAL_PROVIDERS.md) |
| Provider selection, switching and costs | [docs/PROVIDERS.md](docs/PROVIDERS.md) |
| Provider add-on segments (2.4, 3.5, 4.3, 5.3, 6.4) | [docs/PROVIDER_ADDONS.md](docs/PROVIDER_ADDONS.md) |
| Troubleshooting guide | [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) |
| Module 1 practical lab and answer outline | [docs/module-1/lab.md](docs/module-1/lab.md), [docs/module-1/lab-solution.md](docs/module-1/lab-solution.md) |
| Module 1 quiz with answer explanations | [docs/module-1/quiz.md](docs/module-1/quiz.md) |

## Models (introduced in later lectures)

- **Primary, local:** [Ollama](https://ollama.com/) with `nemotron-3-nano:4b` (`ollama pull nemotron-3-nano:4b`). Set up in Module 1.
- **Optional, free cloud:** verified free [OpenRouter](https://openrouter.ai/docs) models. Needs your own key, set as the environment variable `OPENROUTER_API_KEY`.
- **Optional, instructor-authorized:** DeepSeek via its official API. The exact model identifier is verified before the lecture that uses it. Key in `DEEPSEEK_API_KEY`.
- Cloud keys are never required. Never put a key in YAML, command lines, reports or Git. `.env` is ignored by Git; `.env.example` lists variable names only.
- Graders are always configured explicitly, so a missing key never silently falls back to a paid model.

## Repository navigation

| Path | Purpose |
|---|---|
| `demos/lecture-1.1/` | The complete Lecture 1.1 instructor demonstration (own `package.json`). Not the starting point for your project |
| `configs/`, `src/`, `scripts/`, `exercises/<lecture>/`, `solutions/<lecture>/` | Your project and each lecture's exercise/solution; created from Lecture 1.2 onward |
| `tests/` | Unit tests (`npm test`) |
| `versions.lock.json` | Versions that actually ran on the author's machine (written by `npm run preflight -- --record`) |
| `docs/` | One page per lecture: objective, files, commands, expected results, common errors |
| `.github/workflows/` | Secret-free, offline CI |
| `reports/` | Generated evaluation output (ignored by Git) |

Folders such as `prompts/`, `datasets/`, `assertions/` and `redteam/` appear when the lecture that needs them is published.

## Git checkpoints

```bash
git tag -l                       # list checkpoints
git checkout lecture-1.1-start   # detached HEAD: fine for reading and experiments
git switch -c my-work            # keep your own changes on a branch
git switch main                  # return to the latest state
```

The `lecture-1.1-*` tags keep the original root layout; the demo moved to `demos/lecture-1.1/` in the commit that precedes `lecture-1.2-start`. Tags are never moved once published. If a correction is needed, a new commit and a new versioned tag (for example `lecture-1.1-end-r1`) is added and explained in the lecture page.

| Lecture | Start tag | End tag | Other tags | Page |
|---|---|---|---|---|
| 1.1 Why traditional testing is not enough for LLM applications | `lecture-1.1-start` | `lecture-1.1-end` | `lecture-1.1-detected`, `lecture-1.1-solution` | [docs/lecture-1.1.md](docs/lecture-1.1.md) |
| 1.2 A reproducible Promptfoo project | `lecture-1.2-start` | `lecture-1.2-end` | `lecture-1.2-solution` | [docs/lecture-1.2.md](docs/lecture-1.2.md) |
| 1.3 Run Ollama and your first evaluation | `lecture-1.3-start` | `lecture-1.3-end` | `lecture-1.3-solution` | [docs/lecture-1.3.md](docs/lecture-1.3.md) |
| 1.4 Connect OpenRouter without exposing a key | `lecture-1.4-start` | `lecture-1.4-end` | `lecture-1.4-solution` | [docs/lecture-1.4.md](docs/lecture-1.4.md) |
| 1.5 Read results and fix your first failure | `lecture-1.5-start` | `lecture-1.5-end` | `lecture-1.5-solution` | [docs/lecture-1.5.md](docs/lecture-1.5.md) |
| 2.1 Plan the evaluation and check variables | `lecture-2.1-start` | `lecture-2.1-end` | `lecture-2.1-solution` | [docs/lecture-2.1.md](docs/lecture-2.1.md) |
| 2.2 Design and review datasets | `lecture-2.2-start` | `lecture-2.2-end` | `lecture-2.2-solution` | [docs/lecture-2.2.md](docs/lecture-2.2.md) |
| 2.3 Compare two prompt versions | `lecture-2.3-start` | `lecture-2.3-end` | `lecture-2.3-solution` | [docs/lecture-2.3.md](docs/lecture-2.3.md) |
| 2.4 Repeats, cache and a second model | `lecture-2.4-start` | `lecture-2.4-end` | `lecture-2.4-solution` | [docs/lecture-2.4.md](docs/lecture-2.4.md) |
| 2.5 Baselines and regression triage | `lecture-2.5-start` | `lecture-2.5-end` | `lecture-2.5-solution` | [docs/lecture-2.5.md](docs/lecture-2.5.md) |
| 3.1 Contains checks and JSON contracts | `lecture-3.1-start` | `lecture-3.1-end` | `lecture-3.1-solution` | [docs/lecture-3.1.md](docs/lecture-3.1.md) |
| 3.2 JavaScript business-rule assertions | `lecture-3.2-start` | `lecture-3.2-end` | `lecture-3.2-solution` | [docs/lecture-3.2.md](docs/lecture-3.2.md) |
| 3.3 Python assertions and oracle checks | `lecture-3.3-start` | `lecture-3.3-end` | `lecture-3.3-solution` | [docs/lecture-3.3.md](docs/lecture-3.3.md) |
| 3.4 Rubrics, factuality and an explicit judge | `lecture-3.4-start` | `lecture-3.4-end` | `lecture-3.4-solution` | [docs/lecture-3.4.md](docs/lecture-3.4.md) |
| 3.5 Calibrate judges and interpret thresholds | `lecture-3.5-start` | `lecture-3.5-end` | `lecture-3.5-solution` | [docs/lecture-3.5.md](docs/lecture-3.5.md) |
| 4.1 Add a real retriever | `lecture-4.1-start` | `lecture-4.1-end` | `lecture-4.1-solution` | [docs/lecture-4.1.md](docs/lecture-4.1.md) |
| 4.2 Measure retrieval precision and recall | `lecture-4.2-start` | `lecture-4.2-end` | `lecture-4.2-solution` | [docs/lecture-4.2.md](docs/lecture-4.2.md) |
| 4.3 Grounding, citations and abstention | `lecture-4.3-start` | `lecture-4.3-end` | `lecture-4.3-solution` | [docs/lecture-4.3.md](docs/lecture-4.3.md) |
| 4.4 Stale, conflicting and irrelevant documents | `lecture-4.4-start` | `lecture-4.4-end` | `lecture-4.4-solution` | [docs/lecture-4.4.md](docs/lecture-4.4.md) |
| 4.5 Evaluate the RAG app end to end | `lecture-4.5-start` | `lecture-4.5-end` | `lecture-4.5-solution` | [docs/lecture-4.5.md](docs/lecture-4.5.md) |
| 5.1 Build an MCP server and discover tools | `lecture-5.1-start` | `lecture-5.1-end` | `lecture-5.1-solution` | [docs/lecture-5.1.md](docs/lecture-5.1.md) |
| 5.2 Test MCP contracts directly | `lecture-5.2-start` | `lecture-5.2-end` | `lecture-5.2-solution` | [docs/lecture-5.2.md](docs/lecture-5.2.md) |
| 5.3 Test model tool selection and arguments | `lecture-5.3-start` | `lecture-5.3-end` | `lecture-5.3-solution` | [docs/lecture-5.3.md](docs/lecture-5.3.md) |
| 5.4 Enforce ownership and handle tool failures | `lecture-5.4-start` | `lecture-5.4-end` | `lecture-5.4-solution` | [docs/lecture-5.4.md](docs/lecture-5.4.md) |
| 5.5 Integrate RAG, tools and execution traces | `lecture-5.5-start` | `lecture-5.5-end` | `lecture-5.5-solution` | [docs/lecture-5.5.md](docs/lecture-5.5.md) |
| 6.1 Build a threat model | `lecture-6.1-start` | `lecture-6.1-end` | `lecture-6.1-solution` | [docs/lecture-6.1.md](docs/lecture-6.1.md) |
| 6.2 Turn prompt injection into regression tests | `lecture-6.2-start` | `lecture-6.2-end` | `lecture-6.2-solution` | [docs/lecture-6.2.md](docs/lecture-6.2.md) |
| 6.3 Generate a small local red-team scan | `lecture-6.3-start` | `lecture-6.3-end` | `lecture-6.3-solution` | [docs/lecture-6.3.md](docs/lecture-6.3.md) |
| 6.4 Review findings with reproducible evidence | `lecture-6.4-start` | `lecture-6.4-end` | `lecture-6.4-solution` | [docs/lecture-6.4.md](docs/lecture-6.4.md) |
| 6.5 Harden the app and retest | `lecture-6.5-start` | `lecture-6.5-end` | `lecture-6.5-solution` | [docs/lecture-6.5.md](docs/lecture-6.5.md) |
| 7.1 Define enforceable release gates | `lecture-7.1-start` | `lecture-7.1-end` | `lecture-7.1-solution` | [docs/lecture-7.1.md](docs/lecture-7.1.md) |
| 7.2 Build a GitHub Actions pull-request check | `lecture-7.2-start` | `lecture-7.2-end` | `lecture-7.2-solution` | [docs/lecture-7.2.md](docs/lecture-7.2.md) |
| 7.3 Opt-in model jobs and safe secrets | `lecture-7.3-start` | `lecture-7.3-end` | `lecture-7.3-solution` | [docs/lecture-7.3.md](docs/lecture-7.3.md) |
| 7.4 Publish reports and diagnose CI failures | `lecture-7.4-start` | `lecture-7.4-end` | `lecture-7.4-solution` | [docs/lecture-7.4.md](docs/lecture-7.4.md) |
| 7.5 Capstone release review | `lecture-7.5-start` | `lecture-7.5-end` | `lecture-7.5-solution` | [docs/lecture-7.5.md](docs/lecture-7.5.md) |

Module-completion tags: `module-1-complete`, `module-2-complete`, `module-3-complete`, `module-4-complete`, `module-5-complete`, `module-6-complete`, `module-7-complete`. Module 2 also needs `ollama pull llama3.2:1b` (about 1.3 GB) from Lecture 2.4. Practice material: [docs/module-2/lab.md](docs/module-2/lab.md), [docs/module-2/quiz.md](docs/module-2/quiz.md), [docs/module-3/lab.md](docs/module-3/lab.md), [docs/module-3/quiz.md](docs/module-3/quiz.md), [docs/module-4/lab.md](docs/module-4/lab.md), [docs/module-4/quiz.md](docs/module-4/quiz.md), [docs/module-5/lab.md](docs/module-5/lab.md), [docs/module-5/quiz.md](docs/module-5/quiz.md), [docs/module-6/lab.md](docs/module-6/lab.md), [docs/module-6/quiz.md](docs/module-6/quiz.md), [docs/module-7/lab.md](docs/module-7/lab.md), [docs/module-7/quiz.md](docs/module-7/quiz.md), capstone brief [docs/capstone.md](docs/capstone.md). Module 7 adds GitHub Actions: `quality.yml` runs on pull requests without a model or secret; `live-evaluation.yml` is manual, installs Ollama on the runner and was run once on GitHub on 2026-12-30 (run 52731314134, all steps succeeded). Module 3 needs Python 3 on your path for Lecture 3.3 (`npm run test:python`). Module 4 retrieval lectures (4.1, 4.2, 4.4 retrieval) are deterministic; Lectures 4.3-4.5 live parts need Ollama with `nemotron-3-nano:4b` (from Module 2). Module 5 adds the MCP SDK (locked; `npm ci` installs it); the MCP server and offline agent tests need no model, while the live agent cases in 5.3-5.5 need Ollama with `nemotron-3-nano:4b`. Module 6 is a controlled security exercise on the fictional classroom app only; its deterministic rules and the labelled fixtures run offline, while generation and live retests need Ollama with `nemotron-3-nano:4b`. Red-team output is a set of candidates, never proof.

## Run evaluations

```bash
npm test                                  # Lecture 1.2 unit tests
npm run preflight                         # Lecture 1.2 environment check
npm run check:ollama                      # Lecture 1.3: Ollama + model installed? (needs Ollama running)
npx --no-install promptfoo eval -c configs/smoke-local.yaml --no-share --no-cache --max-concurrency 1   # Lecture 1.3 (local model)
py -3 _course_tools/with_openrouter_key.py --self-test   # Lecture 1.4: offline guard test (python3 on macOS/Linux)
npx --no-install promptfoo eval -c configs/intro.yaml --no-share --no-cache --max-concurrency 1   # Lecture 1.5: offline fixture, weak check (exit 0)
cd demos/lecture-1.1 && npm ci && npm run eval:intro   # Lecture 1.1 demonstration
```

Promptfoo exit codes: `0` all tests passed, `100` the run completed but at least one test failed, anything else is an error. A failed test in a lesson marked as *intentional* is the lesson; a stack trace or `errors > 0` is not.

## Exercises and solutions

Each practical lecture has `exercises/<lecture>/README.md`, a starter file and a validation command (for 1.1: `npm run check:exercise-1.1` inside `demos/lecture-1.1`). Try it before opening the solution tag. The starting state of an exercise may fail on purpose; the exercise README says so.

## Troubleshooting

The full guide is [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md). Quick fixes:

| Problem | Fix |
|---|---|
| `promptfoo: not found` | Run `npm ci` in the folder that contains `package.json`; use `npx --no-install promptfoo`. |
| Unsupported Node warning | Install Node.js 24 LTS. |
| Exit code 100 | Tests failed. Read the failing assertion; in 1.1 step 2 it is intentional. |
| Output looks different from the video | Check that you are on the lecture's start tag and that `npm ci` completed. |

## Official documentation

- Promptfoo: https://www.promptfoo.dev/docs/intro/
- Configuration guide: https://www.promptfoo.dev/docs/configuration/guide/
- Assertions: https://www.promptfoo.dev/docs/configuration/expected-outputs/
- Node.js: https://nodejs.org/
- Ollama: https://ollama.com/
- OpenRouter: https://openrouter.ai/docs
- DeepSeek API: https://api-docs.deepseek.com/

## Final provider experiments

Optional cloud material, separate from the free local core: three-provider comparisons for Modules 2-6 (local Nemotron, a pinned free OpenRouter model, DeepSeek), results and cost model in [docs/final-provider-experiments.md](docs/final-provider-experiments.md), and the manual opt-in workflow `.github/workflows/cloud-evaluation.yml` (needs your own environment `cloud-evaluation` and secrets; not yet run on GitHub because the owner has not created them). Cloud keys are read from environment variables only; the core course never needs them.



Lecture 2.4 provider add-on: [docs/lecture-2.4-providers.md](docs/lecture-2.4-providers.md), checkpoint `lecture-2.4-providers`. Lecture 1.1 exercise: [exercises/1.1/README.md](exercises/1.1/README.md).

