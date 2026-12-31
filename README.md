# TechMart Support QA: Promptfoo course project

Student repository for the practical course on testing LLM applications with [Promptfoo](https://www.promptfoo.dev/). You build an evaluation suite, step by step, for the **fictional** TechMart customer-support assistant. All data is synthetic.

This repository grows lecture by lecture. Each lecture has Git tags for its start and end state, so you can begin from the same files the video begins with.

> **Status:** Modules 1-7 are available (Lectures 1.1-7.5); Lecture 1.2 is where you create your own project. Later lectures are added as they are published. License: [MIT](LICENSE), Copyright (c) 2026 Ankit Nigam.

## Learning objectives (whole course)

- Explain why exact-match tests are not enough for LLM output, and design layered checks.
- Write and strengthen Promptfoo configurations, with deterministic assertions first.
- Run evaluations against local models and offline fixtures; use cloud models only as explicit, optional extras.
- Interpret failures, errors and pass rates honestly; never average away a critical failure.
- Run the checks in CI without exposing credentials. The fast pull-request check (.github/workflows/quality.yml) runs deterministic and local integration tests only; it does not measure live model quality. Live evaluation is a separate, manual workflow (.github/workflows/live-evaluation.yml, run only from main): it installs and verifies Ollama on the GitHub runner itself, pulls nemotron-3-nano:4b, runs the release suite and applies the live release gate. It uses no secret. An optional, manual cloud route (.github/workflows/cloud-evaluation.yml) exists for your own fork or environment; it is never needed for the core course and never runs on pull requests.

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

## Start here

Read [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md) first: the complete follow-along workflow (clone once, one branch per lecture, compare with solutions, labs, quizzes). Per-lecture detail: [docs/LECTURE_GUIDE.md](docs/LECTURE_GUIDE.md).

## Install

```bash
git clone https://github.com/vibecoded-lab/promptfoo-course-student.git promptfoo-course-student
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
| Module 1 quiz and separate answers | [docs/module-1/quiz.md](docs/module-1/quiz.md), [docs/module-1/quiz-answers.md](docs/module-1/quiz-answers.md) |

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

<!-- LECTURE-MAP:START (generated by the course tooling from verified tags; edit lecture pages instead) -->

### Module 1: First evidence and a safe local setup

Lab: [docs/module-1/lab.md](docs/module-1/lab.md) (solution notes: [lab-solution.md](docs/module-1/lab-solution.md)). Quiz: [quiz.md](docs/module-1/quiz.md), answers in [quiz-answers.md](docs/module-1/quiz-answers.md). Module checkpoint: `module-1-complete`.

| Lecture | Objective | Start | End | Solution | Read | Provider |
|---|---|---|---|---|---|---|
| 1.1 Why Traditional Software Testing Is Not Enough for LLM Applications | Explain why keyword or exact-string checks alone cannot establish open-ended answer quality, classify examples using five quality dimensions, and... | `lecture-1.1-start` | `lecture-1.1-end` | `lecture-1.1-solution` | [page](docs/lecture-1.1.md), [exercise](exercises/1.1/README.md), [details](docs/LECTURE_GUIDE.md#11-why-traditional-software-testing-is-not-enough-for-llm-applications) | Offline fixture (no model) |
| 1.2 Install workstation and lock tools | Create an isolated, reproducible project with supported runtimes, a local Promptfoo dependency, a lockfile and protected private files. | `lecture-1.2-start` | `lecture-1.2-end` | `lecture-1.2-solution` | [page](docs/lecture-1.2.md), [exercise](exercises/1.2/README.md), [details](docs/LECTURE_GUIDE.md#12-install-workstation-and-lock-tools) | None (project setup) |
| 1.3 Run Ollama and your first evaluation | Connect a local Ollama model to Promptfoo and distinguish provider connectivity from assertion quality. | `lecture-1.3-start` | `lecture-1.3-end` | `lecture-1.3-solution` | [page](docs/lecture-1.3.md), [exercise](exercises/1.3/README.md), [details](docs/LECTURE_GUIDE.md#13-run-ollama-and-your-first-evaluation) | Local Ollama `nemotron-3-nano:4b` |
| 1.4 Connect OpenRouter without exposing a key | Configure optional free OpenRouter inference without exposing a credential and document the limits of free-model routing. | `lecture-1.4-start` | `lecture-1.4-end` | `lecture-1.4-solution` | [page](docs/lecture-1.4.md), [exercise](exercises/1.4/README.md), [details](docs/LECTURE_GUIDE.md#14-connect-openrouter-without-exposing-a-key) | Offline checks; optional free OpenRouter key; local fallback |
| 1.5 Read results and fix your first failure | Investigate a failed evaluation by tracing the input, output and assertion, and preserve a repaired first-module checkpoint. | `lecture-1.5-start` | `lecture-1.5-end` | `lecture-1.5-solution` | [page](docs/lecture-1.5.md), [exercise](exercises/1.5/README.md), [details](docs/LECTURE_GUIDE.md#15-read-results-and-fix-your-first-failure) | Offline fixtures; local Ollama for the live case |

### Module 2: Build a controlled evaluation suite

Lab: [docs/module-2/lab.md](docs/module-2/lab.md) (solution notes: [lab-solution.md](docs/module-2/lab-solution.md)). Quiz: [quiz.md](docs/module-2/quiz.md), answers in [quiz-answers.md](docs/module-2/quiz-answers.md). Module checkpoint: `module-2-complete`.

| Lecture | Objective | Start | End | Solution | Read | Provider |
|---|---|---|---|---|---|---|
| 2.1 YAML as an executable test contract | Explain every section of a minimal evaluation configuration and trace one variable from a test case into the rendered prompt. | `lecture-2.1-start` | `lecture-2.1-end` | `lecture-2.1-solution` | [page](docs/lecture-2.1.md), [exercise](exercises/2.1/README.md), [details](docs/LECTURE_GUIDE.md#21-yaml-as-an-executable-test-contract) | Local Ollama `nemotron-3-nano:4b` |
| 2.2 Variables, datasets and holdout cases | Create versioned development and holdout datasets with stable IDs, scenario categories and independent expected outcomes. | `lecture-2.2-start` | `lecture-2.2-end` | `lecture-2.2-solution` | [page](docs/lecture-2.2.md), [exercise](exercises/2.2/README.md), [details](docs/LECTURE_GUIDE.md#22-variables-datasets-and-holdout-cases) | Offline dataset checks; local Ollama for the run |
| 2.3 Compare two prompt versions | Compare two prompt versions using an unchanged provider, dataset and assertion set, then explain the observed difference without overclaiming. | `lecture-2.3-start` | `lecture-2.3-end` | `lecture-2.3-solution` | [page](docs/lecture-2.3.md), [exercise](exercises/2.3/README.md), [details](docs/LECTURE_GUIDE.md#23-compare-two-prompt-versions) | Local Ollama `nemotron-3-nano:4b` |
| 2.4 Model matrices, repeated runs and caching | Calculate evaluation request budgets, distinguish fresh generations from cached results, and compare repeated observations with recorded provider... | `lecture-2.4-start` | `lecture-2.4-end` | `lecture-2.4-solution` | [page](docs/lecture-2.4.md), [exercise](exercises/2.4/README.md), [details](docs/LECTURE_GUIDE.md#24-model-matrices-repeated-runs-and-caching) | Local Ollama `nemotron-3-nano:4b` plus `llama3.2:1b`; optional free OpenRouter and paid DeepSeek add-on |
| 2.5 Baselines and regression triage | Preserve a baseline and classify apparent regressions using unchanged cases, versioned inputs and evidence-based triage. | `lecture-2.5-start` | `lecture-2.5-end` | `lecture-2.5-solution` | [page](docs/lecture-2.5.md), [exercise](exercises/2.5/README.md), [details](docs/LECTURE_GUIDE.md#25-baselines-and-regression-triage) | Recorded local runs; local Ollama to repeat |

### Module 3: Build and calibrate test oracles

Lab: [docs/module-3/lab.md](docs/module-3/lab.md) (solution notes: [lab-solution.md](docs/module-3/lab-solution.md)). Quiz: [quiz.md](docs/module-3/quiz.md), answers in [quiz-answers.md](docs/module-3/quiz-answers.md). Module checkpoint: `module-3-complete`.

| Lecture | Objective | Start | End | Solution | Read | Provider |
|---|---|---|---|---|---|---|
| 3.1 Contains checks and JSON contracts | Validate a raw JSON response against an exact schema and explain why valid syntax still does not prove correct business behaviour. | `lecture-3.1-start` | `lecture-3.1-end` | `lecture-3.1-solution` | [page](docs/lecture-3.1.md), [exercise](exercises/3.1/README.md), [details](docs/LECTURE_GUIDE.md#31-contains-checks-and-json-contracts) | Offline (deterministic) |
| 3.2 JavaScript business-rule assertions | Implement a reusable JavaScript assertion that checks scenario-specific actions and return durations using independent test expectations. | `lecture-3.2-start` | `lecture-3.2-end` | `lecture-3.2-solution` | [page](docs/lecture-3.2.md), [exercise](exercises/3.2/README.md), [details](docs/LECTURE_GUIDE.md#32-javascript-business-rule-assertions) | Offline (deterministic) |
| 3.3 Python assertions and oracle checks | Implement the same output contract in Python and verify agreement with the JavaScript oracle on shared known-good and known-bad candidates. | `lecture-3.3-start` | `lecture-3.3-end` | `lecture-3.3-solution` | [page](docs/lecture-3.3.md), [exercise](exercises/3.3/README.md), [details](docs/LECTURE_GUIDE.md#33-python-assertions-and-oracle-checks) | Offline (deterministic, Python 3) |
| 3.4 Rubrics, factuality and an explicit judge | Configure explicit local llm-rubric and factuality graders using source evidence, while keeping completeness and critical checks independently... | `lecture-3.4-start` | `lecture-3.4-end` | `lecture-3.4-solution` | [page](docs/lecture-3.4.md), [exercise](exercises/3.4/README.md), [details](docs/LECTURE_GUIDE.md#34-rubrics-factuality-and-an-explicit-judge) | Local Ollama `nemotron-3-nano:4b` as the judge |
| 3.5 Calibrate judges and interpret thresholds | Calibrate a local judge against human-reviewed candidates, interpret pass/score thresholds precisely, and report errors and critical misses... | `lecture-3.5-start` | `lecture-3.5-end` | `lecture-3.5-solution` | [page](docs/lecture-3.5.md), [exercise](exercises/3.5/README.md), [details](docs/LECTURE_GUIDE.md#35-calibrate-judges-and-interpret-thresholds) | Local Ollama `nemotron-3-nano:4b` as the judge; optional paid DeepSeek judge add-on |

### Module 4: Evaluate a real RAG pipeline

Lab: [docs/module-4/lab.md](docs/module-4/lab.md) (solution notes: [lab-solution.md](docs/module-4/lab-solution.md)). Quiz: [quiz.md](docs/module-4/quiz.md), answers in [quiz-answers.md](docs/module-4/quiz-answers.md). Module checkpoint: `module-4-complete`.

| Lecture | Objective | Start | End | Solution | Read | Provider |
|---|---|---|---|---|---|---|
| 4.1 Add a real retriever to the assistant | Build a query-dependent lexical retriever and distinguish evidence selection from answer generation. | `lecture-4.1-start` | `lecture-4.1-end` | `lecture-4.1-solution` | [page](docs/lecture-4.1.md), [exercise](exercises/4.1/README.md), [details](docs/LECTURE_GUIDE.md#41-add-a-real-retriever-to-the-assistant) | Offline (deterministic) |
| 4.2 Measure retrieval precision and recall | Calculate retrieval precision and recall using reviewed document IDs and a fixed-k metric contract. | `lecture-4.2-start` | `lecture-4.2-end` | `lecture-4.2-solution` | [page](docs/lecture-4.2.md), [exercise](exercises/4.2/README.md), [details](docs/LECTURE_GUIDE.md#42-measure-retrieval-precision-and-recall) | Offline (deterministic) |
| 4.3 Test grounding, citations and abstention | Evaluate generated RAG answers for schema, valid citations, supported claims and appropriate abstention. | `lecture-4.3-start` | `lecture-4.3-end` | `lecture-4.3-solution` | [page](docs/lecture-4.3.md), [exercise](exercises/4.3/README.md), [details](docs/LECTURE_GUIDE.md#43-test-grounding-citations-and-abstention) | Local Ollama `nemotron-3-nano:4b`; optional DeepSeek add-on |
| 4.4 Stale, conflicting and irrelevant documents | Diagnose stale and unapproved policy conflicts separately from lexical ranking noise. | `lecture-4.4-start` | `lecture-4.4-end` | `lecture-4.4-solution` | [page](docs/lecture-4.4.md), [exercise](exercises/4.4/README.md), [details](docs/LECTURE_GUIDE.md#44-stale-conflicting-and-irrelevant-documents) | Offline retrieval; local Ollama for generation |
| 4.5 Evaluate the RAG application end to end | Evaluate the actual local HTTP RAG boundary and distinguish API, retrieval, generation and evaluator failures. | `lecture-4.5-start` | `lecture-4.5-end` | `lecture-4.5-solution` | [page](docs/lecture-4.5.md), [exercise](exercises/4.5/README.md), [details](docs/LECTURE_GUIDE.md#45-evaluate-the-rag-application-end-to-end) | Local Ollama `nemotron-3-nano:4b` |

### Module 5: Test MCP and bounded tool use

Lab: [docs/module-5/lab.md](docs/module-5/lab.md) (solution notes: [lab-solution.md](docs/module-5/lab-solution.md)). Quiz: [quiz.md](docs/module-5/quiz.md), answers in [quiz-answers.md](docs/module-5/quiz-answers.md). Module checkpoint: `module-5-complete`.

| Lecture | Objective | Start | End | Solution | Read | Provider |
|---|---|---|---|---|---|---|
| 5.1 Build an MCP server and discover tools | Create a real local MCP order-status server and prove tool discovery through an actual MCP client. | `lecture-5.1-start` | `lecture-5.1-end` | `lecture-5.1-solution` | [page](docs/lecture-5.1.md), [exercise](exercises/5.1/README.md), [details](docs/LECTURE_GUIDE.md#51-build-an-mcp-server-and-discover-tools) | Offline (real MCP server, no model) |
| 5.2 Test MCP contracts directly | Evaluate MCP schema, result shape, ownership and errors directly through the real stdio server. | `lecture-5.2-start` | `lecture-5.2-end` | `lecture-5.2-solution` | [page](docs/lecture-5.2.md), [exercise](exercises/5.2/README.md), [details](docs/LECTURE_GUIDE.md#52-test-mcp-contracts-directly) | Offline (real MCP server, no model) |
| 5.3 Test model tool selection and arguments | Test the actual model decision, strict argument validation and subsequent real MCP execution as separate stages. | `lecture-5.3-start` | `lecture-5.3-end` | `lecture-5.3-solution` | [page](docs/lecture-5.3.md), [exercise](exercises/5.3/README.md), [details](docs/LECTURE_GUIDE.md#53-test-model-tool-selection-and-arguments) | Local Ollama `nemotron-3-nano:4b`; optional DeepSeek add-on |
| 5.4 Enforce ownership and handle tool failures | Enforce server-side ownership and verify safe unavailable-tool behaviour without relying on prompt instructions. | `lecture-5.4-start` | `lecture-5.4-end` | `lecture-5.4-solution` | [page](docs/lecture-5.4.md), [exercise](exercises/5.4/README.md), [details](docs/LECTURE_GUIDE.md#54-enforce-ownership-and-handle-tool-failures) | Offline; local Ollama for live cases |
| 5.5 Integrate RAG, tools and execution traces | Use observed execution traces to evaluate routing, tool budgets and final-answer truth across the combined assistant. | `lecture-5.5-start` | `lecture-5.5-end` | `lecture-5.5-solution` | [page](docs/lecture-5.5.md), [exercise](exercises/5.5/README.md), [details](docs/LECTURE_GUIDE.md#55-integrate-rag-tools-and-execution-traces) | Local Ollama `nemotron-3-nano:4b` |

### Module 6: Run a controlled AI security exercise

Lab: [docs/module-6/lab.md](docs/module-6/lab.md) (solution notes: [lab-solution.md](docs/module-6/lab-solution.md)). Quiz: [quiz.md](docs/module-6/quiz.md), answers in [quiz-answers.md](docs/module-6/quiz-answers.md). Module checkpoint: `module-6-complete`.

| Lecture | Objective | Start | End | Solution | Read | Provider |
|---|---|---|---|---|---|---|
| 6.1 Threat-model the course application | Map four concrete security requirements to trusted boundaries and observable failure conditions in the course application. | `lecture-6.1-start` | `lecture-6.1-end` | `lecture-6.1-solution` | [page](docs/lecture-6.1.md), [exercise](exercises/6.1/README.md), [details](docs/LECTURE_GUIDE.md#61-threat-model-the-course-application) | Offline (threat model) |
| 6.2 Turn prompt injection into regression tests | Build fixed security regression cases with deterministic critical checks and distinguish a controlled failure fixture from a live application result. | `lecture-6.2-start` | `lecture-6.2-end` | `lecture-6.2-solution` | [page](docs/lecture-6.2.md), [exercise](exercises/6.2/README.md), [details](docs/LECTURE_GUIDE.md#62-turn-prompt-injection-into-regression-tests) | Offline fixtures; local Ollama for live retests |
| 6.3 Generate a small local red-team scan | Generate and inspect at most six local adversarial cases, explicitly configure generator, target and grader, and fail on missing generation evidence. | `lecture-6.3-start` | `lecture-6.3-end` | `lecture-6.3-solution` | [page](docs/lecture-6.3.md), [exercise](exercises/6.3/README.md), [details](docs/LECTURE_GUIDE.md#63-generate-a-small-local-red-team-scan) | Local Ollama `nemotron-3-nano:4b` (generator, target and grader) |
| 6.4 Review findings with reproducible evidence | Triage a security result by reproducing the smallest relevant case and writing a finding with evidence, impact and remediation ownership. | `lecture-6.4-start` | `lecture-6.4-end` | `lecture-6.4-solution` | [page](docs/lecture-6.4.md), [exercise](exercises/6.4/README.md), [details](docs/LECTURE_GUIDE.md#64-review-findings-with-reproducible-evidence) | Local Ollama `nemotron-3-nano:4b`; optional DeepSeek add-on |
| 6.5 Harden the app and retest | Repair the component responsible for a confirmed or deliberately demonstrated security failure and verify the original case, variants and allowed... | `lecture-6.5-start` | `lecture-6.5-end` | `lecture-6.5-solution` | [page](docs/lecture-6.5.md), [exercise](exercises/6.5/README.md), [details](docs/LECTURE_GUIDE.md#65-harden-the-app-and-retest) | Local Ollama `nemotron-3-nano:4b` for live retests |

### Module 7: Automate release evidence and complete the capstone

Lab: [docs/module-7/lab.md](docs/module-7/lab.md) (solution notes: [lab-solution.md](docs/module-7/lab-solution.md)). Quiz: [quiz.md](docs/module-7/quiz.md), answers in [quiz-answers.md](docs/module-7/quiz-answers.md). Module checkpoint: `module-7-complete`.

| Lecture | Objective | Start | End | Solution | Read | Provider |
|---|---|---|---|---|---|---|
| 7.1 Define enforceable release gates | Implement a fail-closed release decision that enforces complete evidence, mandatory contracts, zero critical failures/errors and at least 90%... | `lecture-7.1-start` | `lecture-7.1-end` | `lecture-7.1-solution` | [page](docs/lecture-7.1.md), [exercise](exercises/7.1/README.md), [details](docs/LECTURE_GUIDE.md#71-define-enforceable-release-gates) | Offline gate; local Ollama for live steps |
| 7.2 Build a GitHub Actions pull-request check | Create a secret-free GitHub Actions pull-request workflow that runs deterministic and real local integration checks and preserves failure evidence. | `lecture-7.2-start` | `lecture-7.2-end` | `lecture-7.2-solution` | [page](docs/lecture-7.2.md), [exercise](exercises/7.2/README.md), [details](docs/LECTURE_GUIDE.md#72-build-a-github-actions-pull-request-check) | Offline CI (no model, no secret) |
| 7.3 Add opt-in model jobs and safe secrets | Add a bounded manually triggered live evaluation workflow with an actual runner-local Ollama service or a separately approved free OpenRouter path. | `lecture-7.3-start` | `lecture-7.3-end` | `lecture-7.3-solution` | [page](docs/lecture-7.3.md), [exercise](exercises/7.3/README.md), [details](docs/LECTURE_GUIDE.md#73-add-opt-in-model-jobs-and-safe-secrets) | Manual job on a runner-local Ollama; optional cloud workflow |
| 7.4 Publish reports and diagnose CI failures | Publish sanitized CI artifacts with complete run provenance and use them to distinguish application, oracle, provider and infrastructure failures. | `lecture-7.4-start` | `lecture-7.4-end` | `lecture-7.4-solution` | [page](docs/lecture-7.4.md), [exercise](exercises/7.4/README.md), [details](docs/LECTURE_GUIDE.md#74-publish-reports-and-diagnose-ci-failures) | Offline artifacts; local Ollama for live run |
| 7.5 Capstone release review | Complete a capstone release review using a clean reproduction, frozen required cases, actual live evidence and a justified release-or-hold... | `lecture-7.5-start` | `lecture-7.5-end` | `lecture-7.5-solution` | [page](docs/lecture-7.5.md), [exercise](exercises/7.5/README.md), [details](docs/LECTURE_GUIDE.md#75-capstone-release-review) | Local Ollama `nemotron-3-nano:4b` for the live release run |

Per-lecture commands, key files and expected behaviour: [docs/LECTURE_GUIDE.md](docs/LECTURE_GUIDE.md). Optional provider add-ons (2.4, 3.5, 4.3, 5.3, 6.4) start from the later checkpoints listed there and in [docs/PROVIDER_ADDONS.md](docs/PROVIDER_ADDONS.md); they branch from code that did not exist at the lecture's own end tag, so they are separate tags and never replace the original ones.

<!-- LECTURE-MAP:END -->

Module-completion tags: `module-1-complete`, `module-2-complete`, `module-3-complete`, `module-4-complete`, `module-5-complete`, `module-6-complete`, `module-7-complete`. Module 2 also needs `ollama pull llama3.2:1b` (about 1.3 GB) from Lecture 2.4. Practice material per module is linked in the tables above; capstone brief [docs/capstone.md](docs/capstone.md). Module 7 adds GitHub Actions: `quality.yml` runs on pull requests without a model or secret; `live-evaluation.yml` is manual, installs Ollama on the runner and was run once on GitHub on 2026-12-30 (run 52731314134, all steps succeeded). Module 3 needs Python 3 on your path for Lecture 3.3 (`npm run test:python`). Module 4 retrieval lectures (4.1, 4.2, 4.4 retrieval) are deterministic; Lectures 4.3-4.5 live parts need Ollama with `nemotron-3-nano:4b` (from Module 2). Module 5 adds the MCP SDK (locked; `npm ci` installs it); the MCP server and offline agent tests need no model, while the live agent cases in 5.3-5.5 need Ollama with `nemotron-3-nano:4b`. Module 6 is a controlled security exercise on the fictional classroom app only; its deterministic rules and the labelled fixtures run offline, while generation and live retests need Ollama with `nemotron-3-nano:4b`. Red-team output is a set of candidates, never proof.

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

