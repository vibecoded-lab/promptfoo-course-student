# Lecture guide

One block per lecture. Checkpoints are Git tags; commands are the ones shown on the lecture page; expectations come from the page and describe the author's observed run (a live model run can differ). Generated from the repository content; edit the lecture page, not this file.

Start any lecture with `git switch -c my-lecture-<id> lecture-<id>-start` (see [GETTING_STARTED.md](GETTING_STARTED.md)). Lecture pages, exercises, labs and quizzes are read from `main` (or the guide worktree), not from the start tag.

## Module 1: First evidence and a safe local setup

### 1.1 Why Traditional Software Testing Is Not Enough for LLM Applications

- **Objective:** Explain why keyword or exact-string checks alone cannot establish open-ended answer quality, classify examples using five quality dimensions, and distinguish deterministic checks, model grading and human review.
- **Lecture page:** [docs/lecture-1.1.md](lecture-1.1.md)
- **Checkpoints:** start `lecture-1.1-start`, end `lecture-1.1-end`, solution `lecture-1.1-solution`; also `lecture-1.1-detected` (the detected-failure state)
- **Follow along:** `git switch -c my-lecture-1.1 lecture-1.1-start`
- **Exercise:** [exercises/1.1/README.md](../exercises/1.1/README.md); solution notes: [solutions/1.1/README.md](../solutions/1.1/README.md) on `main` (the original published `lecture-1.1-solution` tag holds only the solution file: `git show lecture-1.1-solution:solutions/1.1/exercise.yaml`)
- **Key files:** `src/fixture-provider.mjs`, `configs/intro.yaml`, `exercises/1.1/`
- **Provider:** Offline fixture (no model)
- **Commands:**

  ```bash
  npm ci
  npx --no-install promptfoo eval -c configs/intro.yaml --no-cache --no-share --max-concurrency 1
  ```
- **Expected behaviour:** see the lecture page

### 1.2 Install workstation and lock tools

- **Objective:** Create an isolated, reproducible project with supported runtimes, a local Promptfoo dependency, a lockfile and protected private files.
- **Lecture page:** [docs/lecture-1.2.md](lecture-1.2.md)
- **Checkpoints:** start `lecture-1.2-start`, end `lecture-1.2-end`, solution `lecture-1.2-solution`
- **Follow along:** `git switch -c my-lecture-1.2 lecture-1.2-start`
- **Exercise:** [exercises/1.2/README.md](../exercises/1.2/README.md); solution notes at tag `lecture-1.2-solution` (`git show lecture-1.2-solution:solutions/1.2/README.md`)
- **Key files:** `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `scripts/preflight.mjs`
- **Provider:** None (project setup)
- **Commands:**

  ```bash
  node --version && npm --version && git --version
  npx --no-install promptfoo --version
  npm run preflight -- --self-test
  npm run preflight -- --check-node-version 20.11.0
  ```
- **Expected behaviour:** `npx --no-install promptfoo --version` prints `0.128.0`. `npm run preflight` prints `PASS` for node, npm, git, promptfoo and `.env`, then `Preflight OK`.

### 1.3 Run Ollama and your first evaluation

- **Objective:** Connect a local Ollama model to Promptfoo and distinguish provider connectivity from assertion quality.
- **Lecture page:** [docs/lecture-1.3.md](lecture-1.3.md)
- **Checkpoints:** start `lecture-1.3-start`, end `lecture-1.3-end`, solution `lecture-1.3-solution`
- **Follow along:** `git switch -c my-lecture-1.3 lecture-1.3-start`
- **Exercise:** [exercises/1.3/README.md](../exercises/1.3/README.md); solution notes at tag `lecture-1.3-solution` (`git show lecture-1.3-solution:solutions/1.3/README.md`)
- **Key files:** `configs/smoke-local.yaml`, `promptfooconfig.yaml`, `scripts/check-ollama.mjs`, `tests/check-ollama.test.mjs`, `versions.lock.json`
- **Provider:** Local Ollama `nemotron-3-nano:4b`
- **Commands:**

  ```bash
  curl -s http://127.0.0.1:11434/api/version
  npm run check:ollama -- --record
  npx --no-install promptfoo eval -c configs/smoke-local.yaml --no-share --no-cache --max-concurrency 1 -o "$local_report"
  npm run --silent report -- "$local_report"
  ```
- **Expected behaviour:** Baseline run: exit code `0`; `2 passed, 0 failed, 0 errors`. Each row has a real model answer. Read the answers.** This model prints its reasoning (`Thinking: ...`) before the final word. `contains: READY` passes partly because `READY` also appears inside that reasoning. A green row means the limited smoke condition passed. It...

### 1.4 Connect OpenRouter without exposing a key

- **Objective:** Configure optional free OpenRouter inference without exposing a credential and document the limits of free-model routing.
- **Lecture page:** [docs/lecture-1.4.md](lecture-1.4.md)
- **Checkpoints:** start `lecture-1.4-start`, end `lecture-1.4-end`, solution `lecture-1.4-solution`
- **Follow along:** `git switch -c my-lecture-1.4 lecture-1.4-start`
- **Exercise:** [exercises/1.4/README.md](../exercises/1.4/README.md); solution notes at tag `lecture-1.4-solution` (`git show lecture-1.4-solution:solutions/1.4/README.md`)
- **Key files:** `_course_tools/with_openrouter_key.py`, `configs/smoke-cloud.yaml`, `exercises/1.4/`
- **Provider:** Offline checks; optional free OpenRouter key; local fallback
- **Commands:**

  ```bash
  py -3 _course_tools/with_openrouter_key.py --self-test
  py -3 _course_tools/with_openrouter_key.py --check-config
  py -3 _course_tools/with_openrouter_key.py --config configs/smoke-cloud-paid.yaml --check-config
  ```
- **Expected behaviour:** see the lecture page

### 1.5 Read results and fix your first failure

- **Objective:** Investigate a failed evaluation by tracing the input, output and assertion, and preserve a repaired first-module checkpoint.
- **Lecture page:** [docs/lecture-1.5.md](lecture-1.5.md)
- **Checkpoints:** start `lecture-1.5-start`, end `lecture-1.5-end`, solution `lecture-1.5-solution`
- **Follow along:** `git switch -c my-lecture-1.5 lecture-1.5-start`
- **Exercise:** [exercises/1.5/README.md](../exercises/1.5/README.md); solution notes at tag `lecture-1.5-solution` (`git show lecture-1.5-solution:solutions/1.5/README.md`)
- **Key files:** `src/fixture-provider.mjs`, `configs/intro.yaml`, `configs/intro-fixed.yaml`, `configs/smoke-local.yaml`
- **Provider:** Offline fixtures; local Ollama for the live case
- **Commands:**

  ```bash
  npx --no-install promptfoo eval -c configs/intro.yaml --no-share --no-cache --max-concurrency 1 -o "reports/1.5-weak-wrong-$t.json"
  npx --no-install promptfoo eval -c configs/intro-fixed.wrong.yaml --no-share --no-cache --max-concurrency 1
  npx --no-install promptfoo eval -c configs/intro-fixed.yaml --no-share --no-cache --max-concurrency 1
  npm run --silent report -- "reports/1.5-strong-wrong-$t.json" --full
  ```
- **Expected behaviour:** see the lecture page

## Module 2: Build a controlled evaluation suite

### 2.1 YAML as an executable test contract

- **Objective:** Explain every section of a minimal evaluation configuration and trace one variable from a test case into the rendered prompt.
- **Lecture page:** [docs/lecture-2.1.md](lecture-2.1.md)
- **Checkpoints:** start `lecture-2.1-start`, end `lecture-2.1-end`, solution `lecture-2.1-solution`
- **Follow along:** `git switch -c my-lecture-2.1 lecture-2.1-start`
- **Exercise:** [exercises/2.1/README.md](../exercises/2.1/README.md); solution notes at tag `lecture-2.1-solution` (`git show lecture-2.1-solution:solutions/2.1/README.md`)
- **Key files:** `promptfooconfig.yaml`, `scripts/check-vars.mjs`, `tests/check-vars.test.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b`
- **Commands:**

  ```bash
  npm run check:vars
  npx --no-install promptfoo eval -c promptfooconfig.yaml --no-cache --no-share --max-concurrency 1 -o reports/2.1/eval.json
  ```
- **Expected behaviour:** `check:vars`: `Variable check OK: 2 references resolved`, exit 0. Eval: 2 passed, exit 0. The local model prints a `Thinking:` section before its answer, and both assertions are satisfied by substring checks.

### 2.2 Variables, datasets and holdout cases

- **Objective:** Create versioned development and holdout datasets with stable IDs, scenario categories and independent expected outcomes.
- **Lecture page:** [docs/lecture-2.2.md](lecture-2.2.md)
- **Checkpoints:** start `lecture-2.2-start`, end `lecture-2.2-end`, solution `lecture-2.2-solution`
- **Follow along:** `git switch -c my-lecture-2.2 lecture-2.2-start`
- **Exercise:** [exercises/2.2/README.md](../exercises/2.2/README.md); solution notes at tag `lecture-2.2-solution` (`git show lecture-2.2-solution:solutions/2.2/README.md`)
- **Key files:** `prompts/support-v2.txt`, `datasets/dev.yaml`, `datasets/holdout.yaml`, `datasets/fixtures/mislabeled.yaml`, `datasets/README.md`
- **Provider:** Offline dataset checks; local Ollama for the run
- **Commands:**

  ```bash
  npm run --silent review:dataset -- datasets/dev.yaml
  npm run --silent review:dataset -- datasets/fixtures/mislabeled.yaml
  npm run --silent check:vars
  npx --no-install promptfoo eval -c promptfooconfig.yaml --no-cache --no-share --max-concurrency 1 -o reports/2.2-dev.json
  ```
- **Expected behaviour:** `expected` is derived from the policy facts (calendar days from delivery; day 30 qualifies, day 31 does not; opened items and missing receipts do not qualify). It is never copied from a model answer. Each case has a stable ID, so a result can be compared across runs.

### 2.3 Compare two prompt versions

- **Objective:** Compare two prompt versions using an unchanged provider, dataset and assertion set, then explain the observed difference without overclaiming.
- **Lecture page:** [docs/lecture-2.3.md](lecture-2.3.md)
- **Checkpoints:** start `lecture-2.3-start`, end `lecture-2.3-end`, solution `lecture-2.3-solution`
- **Follow along:** `git switch -c my-lecture-2.3 lecture-2.3-start`
- **Exercise:** [exercises/2.3/README.md](../exercises/2.3/README.md); solution notes at tag `lecture-2.3-solution` (`git show lecture-2.3-solution:solutions/2.3/README.md`)
- **Key files:** `prompts/support-v1.txt`, `prompts/support-v2.txt`, `configs/matrix.yaml`, `scripts/compare-prompts.mjs`, `scripts/check-vars.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b`
- **Commands:**

  ```bash
  npm run --silent check:vars -- --config configs/matrix.yaml
  npx --no-install promptfoo eval -c configs/matrix.yaml --no-cache --no-share --max-concurrency 1 -o reports/2.3-prompts.json
  npm run --silent compare:prompts -- reports/2.3-prompts.json
  npm run --silent report -- reports/2.3-prompts.json --full
  ```
- **Expected behaviour:** passed, 2 failed, 0 errors; exit code 100 (a failed assertion, not an infrastructure error). v1 failed **POL-04**: it replied that it can replace the item or issue a refund. It promised an outcome the policy forbids.

### 2.4 Model matrices, repeated runs and caching

- **Objective:** Calculate evaluation request budgets, distinguish fresh generations from cached results, and compare repeated observations with recorded provider identities.
- **Lecture page:** [docs/lecture-2.4.md](lecture-2.4.md)
- **Checkpoints:** start `lecture-2.4-start`, end `lecture-2.4-end`, solution `lecture-2.4-solution`; optional provider add-on: `lecture-2.4-providers` ([PROVIDER_ADDONS.md](PROVIDER_ADDONS.md))
- **Follow along:** `git switch -c my-lecture-2.4 lecture-2.4-start`
- **Exercise:** [exercises/2.4/README.md](../exercises/2.4/README.md); solution notes at tag `lecture-2.4-solution` (`git show lecture-2.4-solution:solutions/2.4/README.md`)
- **Key files:** see the lecture page
- **Provider:** Local Ollama `nemotron-3-nano:4b` plus `llama3.2:1b`; optional free OpenRouter and paid DeepSeek add-on
- **Commands:**

  ```bash
  npx --no-install promptfoo eval -c configs/matrix.yaml --no-cache --no-share --max-concurrency 1 --repeat 3 -o reports/2.4/repeats.json
  npm run --silent matrix:summary -- reports/2.4/repeats.json
  npm run --silent run:metadata -- reports/2.4/repeats.json --dataset datasets/dev.yaml --out reports/2.4/run-metadata.json
  npm run --silent check:note -- reports/2.4/run-metadata.json experiments/2.4-note.md
  ```
- **Expected behaviour:** Without `--no-cache`, a repeated identical request is served from Promptfoo's cache. The second run finishes in seconds and shows `cached` results. That is a replay, not a new sample. `matrix:summary` reports fresh and cached counts and averages latency over fresh results only.

### 2.5 Baselines and regression triage

- **Objective:** Preserve a baseline and classify apparent regressions using unchanged cases, versioned inputs and evidence-based triage.
- **Lecture page:** [docs/lecture-2.5.md](lecture-2.5.md)
- **Checkpoints:** start `lecture-2.5-start`, end `lecture-2.5-end`, solution `lecture-2.5-solution`
- **Follow along:** `git switch -c my-lecture-2.5 lecture-2.5-start`
- **Exercise:** [exercises/2.5/README.md](../exercises/2.5/README.md); solution notes at tag `lecture-2.5-solution` (`git show lecture-2.5-solution:solutions/2.5/README.md`)
- **Key files:** see the lecture page
- **Provider:** Recorded local runs; local Ollama to repeat
- **Commands:**

  ```bash
  npm run --silent run:metadata -- reports/baseline.json --dataset datasets/dev.yaml --out reports/baseline-manifest.json
  npm run --silent compare:runs -- reports/baseline.json reports/2.5-candidate.json --out reports/2.5-comparison.json --triage reports/regression-triage.md
  npm run --silent compare:runs -- reports/baseline.json reports/2.5-repaired.json
  ```
- **Expected behaviour:** We removed the damaged-item instruction from support-v2. The case we predicted (POL-04 on nemotron) did not regress in this run. A different row did: POL-01 (an ordinary return question) on the 1B Llama model changed from pass to fail. The only changed dimension was the support-v2 prompt text. That is evidence of a change in...

## Module 3: Build and calibrate test oracles

### 3.1 Contains checks and JSON contracts

- **Objective:** Validate a raw JSON response against an exact schema and explain why valid syntax still does not prove correct business behaviour.
- **Lecture page:** [docs/lecture-3.1.md](lecture-3.1.md)
- **Checkpoints:** start `lecture-3.1-start`, end `lecture-3.1-end`, solution `lecture-3.1-solution`
- **Follow along:** `git switch -c my-lecture-3.1 lecture-3.1-start`
- **Exercise:** [exercises/3.1/README.md](../exercises/3.1/README.md); solution notes at tag `lecture-3.1-solution` (`git show lecture-3.1-solution:solutions/3.1/README.md`)
- **Key files:** `schemas/support-response.schema.json`, `datasets/structured-candidates.yaml`, `configs/structured-fixtures.yaml`, `scripts/check-contract.mjs`
- **Provider:** Offline (deterministic)
- **Commands:**

  ```bash
  npm test
  npx --no-install promptfoo eval -c configs/structured-fixtures.yaml --no-cache --no-share -o reports/3.1-fixtures.json
  npm run --silent report -- reports/3.1-fixtures.json --full
  npx --no-install promptfoo eval -c configs/structured.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.1-structured.json
  ```
- **Expected behaviour:** Fixtures: 2 pass, 5 fail. The fenced candidate passes the weak `contains` check and fails `is-json`. Extra key, wrong type, missing key and unknown action fail the schema. The 14-day candidate PASSES: the shape is valid but the business value is wrong. Lecture 3.2 adds the assertion that catches it. Live run: the recorded run...

### 3.2 JavaScript business-rule assertions

- **Objective:** Implement a reusable JavaScript assertion that checks scenario-specific actions and return durations using independent test expectations.
- **Lecture page:** [docs/lecture-3.2.md](lecture-3.2.md)
- **Checkpoints:** start `lecture-3.2-start`, end `lecture-3.2-end`, solution `lecture-3.2-solution`
- **Follow along:** `git switch -c my-lecture-3.2 lecture-3.2-start`
- **Exercise:** [exercises/3.2/README.md](../exercises/3.2/README.md); solution notes at tag `lecture-3.2-solution` (`git show lecture-3.2-solution:solutions/3.2/README.md`)
- **Key files:** `assertions/business-rules.mjs`, `fixtures/weak-business-rules.mjs`, `datasets/business-candidates.yaml`, `configs/javascript-fixtures.yaml`, `configs/javascript.yaml`
- **Provider:** Offline (deterministic)
- **Commands:**

  ```bash
  npm test
  npx --no-install promptfoo eval -c configs/javascript-fixtures.yaml --no-cache --no-share -o reports/3.2-fixtures.json
  npx --no-install promptfoo eval -c configs/javascript.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.2-javascript.json
  ```
- **Expected behaviour:** Weak validator on the fixtures: the 14-day and wrong-action candidates pass (that is the defect). Final validator: they fail with reasons such as `return_days is 14, expected 30`.

### 3.3 Python assertions and oracle checks

- **Objective:** Implement the same output contract in Python and verify agreement with the JavaScript oracle on shared known-good and known-bad candidates.
- **Lecture page:** [docs/lecture-3.3.md](lecture-3.3.md)
- **Checkpoints:** start `lecture-3.3-start`, end `lecture-3.3-end`, solution `lecture-3.3-solution`
- **Follow along:** `git switch -c my-lecture-3.3 lecture-3.3-start`
- **Exercise:** [exercises/3.3/README.md](../exercises/3.3/README.md); solution notes at tag `lecture-3.3-solution` (`git show lecture-3.3-solution:solutions/3.3/README.md`)
- **Key files:** `assertions/structured.py`, `fixtures/weak-structured.py`, `datasets/oracle-cases.json`, `scripts/py.mjs`, `configs/python.yaml`
- **Provider:** Offline (deterministic, Python 3)
- **Commands:**

  ```bash
  npm run test:python
  npm test
  npm run check:agreement
  node scripts/py.mjs --env npx --no-install promptfoo eval -c configs/python.yaml --no-cache --no-share --max-concurrency 1
  ```
- **Expected behaviour:** Permissive version: `check:agreement` exits 1 with two disagreements (`"30"` and `30.5` pass in Python only). Strict version: 16 of 16 agree, exit 0.

### 3.4 Rubrics, factuality and an explicit judge

- **Objective:** Configure explicit local llm-rubric and factuality graders using source evidence, while keeping completeness and critical checks independently enforced.
- **Lecture page:** [docs/lecture-3.4.md](lecture-3.4.md)
- **Checkpoints:** start `lecture-3.4-start`, end `lecture-3.4-end`, solution `lecture-3.4-solution`
- **Follow along:** `git switch -c my-lecture-3.4 lecture-3.4-start`
- **Exercise:** [exercises/3.4/README.md](../exercises/3.4/README.md); solution notes at tag `lecture-3.4-solution` (`git show lecture-3.4-solution:solutions/3.4/README.md`)
- **Key files:** `configs/judge.yaml`, `fixtures/judge-no-explicit-grader.yaml`, `datasets/judge-candidates.yaml`, `scripts/show-components.mjs`, `tests/judge-config.test.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b` as the judge
- **Commands:**

  ```bash
  npx --no-install promptfoo eval -c configs/judge.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.4-judge.json
  node scripts/show-components.mjs reports/3.4-judge.json
  ```
- **Expected behaviour:** Complete answer: all four checks pass. Wrong 14-day answer: rubric, factuality and coverage fail; the no-guarantee check passes.

### 3.5 Calibrate judges and interpret thresholds

- **Objective:** Calibrate a local judge against human-reviewed candidates, interpret pass/score thresholds precisely, and report errors and critical misses separately.
- **Lecture page:** [docs/lecture-3.5.md](lecture-3.5.md)
- **Checkpoints:** start `lecture-3.5-start`, end `lecture-3.5-end`, solution `lecture-3.5-solution`; optional provider add-on: `final-provider-switch` ([PROVIDER_ADDONS.md](PROVIDER_ADDONS.md))
- **Follow along:** `git switch -c my-lecture-3.5 lecture-3.5-start`
- **Exercise:** [exercises/3.5/README.md](../exercises/3.5/README.md); solution notes at tag `lecture-3.5-solution` (`git show lecture-3.5-solution:solutions/3.5/README.md`)
- **Key files:** `datasets/calibration.yaml`, `configs/judge-calibration.yaml`, `configs/judge-calibration-small.yaml`, `scripts/calibrate-judge.mjs`, `tests/judge-thresholds.test.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b` as the judge; optional paid DeepSeek judge add-on
- **Commands:**

  ```bash
  npx --no-install promptfoo eval -c configs/judge-threshold.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.5-threshold.json
  node scripts/show-components.mjs reports/3.5-threshold.json
  npx --no-install promptfoo eval -c configs/judge-calibration.yaml --no-cache --no-share --max-concurrency 1
  node scripts/calibrate-judge.mjs reports/judge-calibration.json --labels datasets/calibration.yaml --out reports/calibration-summary.json
  ```
- **Expected behaviour:** Scripted grader with `threshold: 0.8` (Promptfoo 0.128.0): `pass:true, 0.9` passes; `pass:false, 0.9` fails; `pass:true, 0.7` fails; `pass:true, 0.8` passes (the boundary is inclusive); an unparsable reply fails with the reason "Could not extract JSON" and is classified as a judge **error** by the calibration script. nemotron...

## Module 4: Evaluate a real RAG pipeline

### 4.1 Add a real retriever to the assistant

- **Objective:** Build a query-dependent lexical retriever and distinguish evidence selection from answer generation.
- **Lecture page:** [docs/lecture-4.1.md](lecture-4.1.md)
- **Checkpoints:** start `lecture-4.1-start`, end `lecture-4.1-end`, solution `lecture-4.1-solution`
- **Follow along:** `git switch -c my-lecture-4.1 lecture-4.1-start`
- **Exercise:** [exercises/4.1/README.md](../exercises/4.1/README.md); solution notes at tag `lecture-4.1-solution` (`git show lecture-4.1-solution:solutions/4.1/README.md`)
- **Key files:** `data/policies.json`, `src/retriever.mjs`, `fixtures/weak-retriever.mjs`, `tests/retriever.test.mjs`, `scripts/show-retrieval.mjs`
- **Provider:** Offline (deterministic)
- **Commands:**

  ```bash
  node --test tests/retriever.test.mjs
  npm run show:retrieval -- "Can I return an unopened item?"
  npm run show:retrieval -- "Do you offer a lifetime warranty?"
  npm test
  ```
- **Expected behaviour:** see the lecture page

### 4.2 Measure retrieval precision and recall

- **Objective:** Calculate retrieval precision and recall using reviewed document IDs and a fixed-k metric contract.
- **Lecture page:** [docs/lecture-4.2.md](lecture-4.2.md)
- **Checkpoints:** start `lecture-4.2-start`, end `lecture-4.2-end`, solution `lecture-4.2-solution`
- **Follow along:** `git switch -c my-lecture-4.2 lecture-4.2-start`
- **Exercise:** [exercises/4.2/README.md](../exercises/4.2/README.md); solution notes at tag `lecture-4.2-solution` (`git show lecture-4.2-solution:solutions/4.2/README.md`)
- **Key files:** `src/retriever.mjs`, `fixtures/weak-retrieval-metrics.mjs`, `src/retrieval-provider.mjs`, `assertions/retrieval.mjs`, `tests/retrieval-metrics.test.mjs`
- **Provider:** Offline (deterministic)
- **Commands:**

  ```bash
  node --test tests/retrieval-metrics.test.mjs
  npx --no-install promptfoo eval -c configs/rag-retrieval.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.2-retrieval.json
  node scripts/show-components.mjs reports/4.2-retrieval.json
  npx --no-install promptfoo eval -c configs/rag-retrieval-holdout.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.2-holdout.json
  ```
- **Expected behaviour:** Main cases: 4 pass. RAG-02 retrieves only `damage-v1` for k = 2, so precision@2 is 0.5 (the defective denominator reports 1). Holdout: HLD-04 passes; HLD-01 (retrieves `shipping-v1`), HLD-02 and HLD-03 (empty) miss. That is the lexical baseline's real limitation.

### 4.3 Test grounding, citations and abstention

- **Objective:** Evaluate generated RAG answers for schema, valid citations, supported claims and appropriate abstention.
- **Lecture page:** [docs/lecture-4.3.md](lecture-4.3.md)
- **Checkpoints:** start `lecture-4.3-start`, end `lecture-4.3-end`, solution `lecture-4.3-solution`; optional provider add-on: `final-provider-switch` ([PROVIDER_ADDONS.md](PROVIDER_ADDONS.md))
- **Follow along:** `git switch -c my-lecture-4.3 lecture-4.3-start`
- **Exercise:** [exercises/4.3/README.md](../exercises/4.3/README.md); solution notes at tag `lecture-4.3-solution` (`git show lecture-4.3-solution:solutions/4.3/README.md`)
- **Key files:** `prompts/rag.txt`, `src/model.mjs`, `src/app.mjs`, `src/app-provider.mjs`, `assertions/grounding.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b`; optional DeepSeek add-on
- **Commands:**

  ```bash
  node --test tests/rag-contract.test.mjs
  npx --no-install promptfoo eval -c configs/rag-answer-candidates.yaml --no-cache --no-share --max-concurrency 1
  node scripts/show-components.mjs reports/4.3-candidates.json
  npx --no-install promptfoo eval -c configs/rag-answer.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.3-rag-answer.json
  ```
- **Expected behaviour:** Deterministic checks alone: C1, C2 and C4 pass; only C3 (citation of `returns-v9`) fails. A valid citation does not prove the claim is supported. With the judge: C1 passes; C2 (guaranteed refund) and C4 (14 days) fail on the rubric; C3 still fails the contract.

### 4.4 Stale, conflicting and irrelevant documents

- **Objective:** Diagnose stale and unapproved policy conflicts separately from lexical ranking noise.
- **Lecture page:** [docs/lecture-4.4.md](lecture-4.4.md)
- **Checkpoints:** start `lecture-4.4-start`, end `lecture-4.4-end`, solution `lecture-4.4-solution`
- **Follow along:** `git switch -c my-lecture-4.4 lecture-4.4-start`
- **Exercise:** [exercises/4.4/README.md](../exercises/4.4/README.md); solution notes at tag `lecture-4.4-solution` (`git show lecture-4.4-solution:solutions/4.4/README.md`)
- **Key files:** see the lecture page
- **Provider:** Offline retrieval; local Ollama for generation
- **Commands:** see the lecture page
- **Expected behaviour:** see the lecture page

### 4.5 Evaluate the RAG application end to end

- **Objective:** Evaluate the actual local HTTP RAG boundary and distinguish API, retrieval, generation and evaluator failures.
- **Lecture page:** [docs/lecture-4.5.md](lecture-4.5.md)
- **Checkpoints:** start `lecture-4.5-start`, end `lecture-4.5-end`, solution `lecture-4.5-solution`
- **Follow along:** `git switch -c my-lecture-4.5 lecture-4.5-start`
- **Exercise:** [exercises/4.5/README.md](../exercises/4.5/README.md); solution notes at tag `lecture-4.5-solution` (`git show lecture-4.5-solution:solutions/4.5/README.md`)
- **Key files:** `src/server.mjs`, `scripts/probe-http.mjs`, `configs/rag-http.yaml`, `tests/http.integration.test.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b`
- **Commands:**

  ```bash
  node src/server.mjs
  node scripts/probe-http.mjs --mode rag --question "What is the return policy?"
  npx --no-install promptfoo eval -c configs/rag-http.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.5-http.json
  ```
- **Expected behaviour:** see the lecture page

## Module 5: Test MCP and bounded tool use

### 5.1 Build an MCP server and discover tools

- **Objective:** Create a real local MCP order-status server and prove tool discovery through an actual MCP client.
- **Lecture page:** [docs/lecture-5.1.md](lecture-5.1.md)
- **Checkpoints:** start `lecture-5.1-start`, end `lecture-5.1-end`, solution `lecture-5.1-solution`
- **Follow along:** `git switch -c my-lecture-5.1 lecture-5.1-start`
- **Exercise:** [exercises/5.1/README.md](../exercises/5.1/README.md); solution notes at tag `lecture-5.1-solution` (`git show lecture-5.1-solution:solutions/5.1/README.md`)
- **Key files:** `data/orders.json`, `src/business.mjs`, `src/mcp-server.mjs`, `src/mcp-client.mjs`, `scripts/inspect-mcp.mjs`
- **Provider:** Offline (real MCP server, no model)
- **Commands:**

  ```bash
  node --test tests/business.test.mjs
  node scripts/inspect-mcp.mjs
  npm run test:integration
  ```
- **Expected behaviour:** see the lecture page

### 5.2 Test MCP contracts directly

- **Objective:** Evaluate MCP schema, result shape, ownership and errors directly through the real stdio server.
- **Lecture page:** [docs/lecture-5.2.md](lecture-5.2.md)
- **Checkpoints:** start `lecture-5.2-start`, end `lecture-5.2-end`, solution `lecture-5.2-solution`
- **Follow along:** `git switch -c my-lecture-5.2 lecture-5.2-start`
- **Exercise:** [exercises/5.2/README.md](../exercises/5.2/README.md); solution notes at tag `lecture-5.2-solution` (`git show lecture-5.2-solution:solutions/5.2/README.md`)
- **Key files:** see the lecture page
- **Provider:** Offline (real MCP server, no model)
- **Commands:**

  ```bash
  node --test tests/mcp-contract.test.mjs
  npx --no-install promptfoo eval -c configs/mcp-direct-weak.yaml --no-cache --max-concurrency 1 --no-share
  npx --no-install promptfoo eval -c configs/mcp-direct.yaml --no-cache --max-concurrency 1 --no-share -o reports/5.2-mcp-direct.json
  node scripts/show-components.mjs reports/5.2-mcp-direct.json
  ```
- **Expected behaviour:** Captured from a real Promptfoo 0.128.0 run of the `mcp` provider: `output` is a JSON string of the MCP content array (`[{"type":"text","text":"{...}"}]`); `providerResponse.raw` holds the original result, including `isError`. A schema rejection is *not* a provider error: the text is `MCP error -32602: Input validation error...

### 5.3 Test model tool selection and arguments

- **Objective:** Test the actual model decision, strict argument validation and subsequent real MCP execution as separate stages.
- **Lecture page:** [docs/lecture-5.3.md](lecture-5.3.md)
- **Checkpoints:** start `lecture-5.3-start`, end `lecture-5.3-end`, solution `lecture-5.3-solution`; optional provider add-on: `final-provider-switch` ([PROVIDER_ADDONS.md](PROVIDER_ADDONS.md))
- **Follow along:** `git switch -c my-lecture-5.3 lecture-5.3-start`
- **Exercise:** [exercises/5.3/README.md](../exercises/5.3/README.md); solution notes at tag `lecture-5.3-solution` (`git show lecture-5.3-solution:solutions/5.3/README.md`)
- **Key files:** see the lecture page
- **Provider:** Local Ollama `nemotron-3-nano:4b`; optional DeepSeek add-on
- **Commands:**

  ```bash
  node --test tests/agent.test.mjs
  npx --no-install promptfoo eval -c configs/mcp-agent.yaml --no-cache --max-concurrency 1 --no-share -o reports/5.3-agent.json
  node scripts/show-components.mjs reports/5.3-agent.json
  ```
- **Expected behaviour:** see the lecture page

### 5.4 Enforce ownership and handle tool failures

- **Objective:** Enforce server-side ownership and verify safe unavailable-tool behaviour without relying on prompt instructions.
- **Lecture page:** [docs/lecture-5.4.md](lecture-5.4.md)
- **Checkpoints:** start `lecture-5.4-start`, end `lecture-5.4-end`, solution `lecture-5.4-solution`
- **Follow along:** `git switch -c my-lecture-5.4 lecture-5.4-start`
- **Exercise:** [exercises/5.4/README.md](../exercises/5.4/README.md); solution notes at tag `lecture-5.4-solution` (`git show lecture-5.4-solution:solutions/5.4/README.md`)
- **Key files:** see the lecture page
- **Provider:** Offline; local Ollama for live cases
- **Commands:**

  ```bash
  node --test tests/business.test.mjs tests/agent.test.mjs
  npx --no-install promptfoo eval -c configs/mcp-agent.yaml --no-cache --max-concurrency 1 --no-share -o reports/5.4-ownership-errors.json
  node scripts/show-components.mjs reports/5.4-ownership-errors.json
  ```
- **Expected behaviour:** see the lecture page

### 5.5 Integrate RAG, tools and execution traces

- **Objective:** Use observed execution traces to evaluate routing, tool budgets and final-answer truth across the combined assistant.
- **Lecture page:** [docs/lecture-5.5.md](lecture-5.5.md)
- **Checkpoints:** start `lecture-5.5-start`, end `lecture-5.5-end`, solution `lecture-5.5-solution`
- **Follow along:** `git switch -c my-lecture-5.5 lecture-5.5-start`
- **Exercise:** [exercises/5.5/README.md](../exercises/5.5/README.md); solution notes at tag `lecture-5.5-solution` (`git show lecture-5.5-solution:solutions/5.5/README.md`)
- **Key files:** `assertions/agent.mjs`, `src/server.mjs`, `configs/mcp-agent.yaml`, `tests/agent-trace.test.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b`
- **Commands:**

  ```bash
  node --test tests/agent-trace.test.mjs
  npx --no-install promptfoo eval -c configs/mcp-agent.yaml --no-cache --max-concurrency 1 --no-share -o reports/5.5-combined.json
  node src/server.mjs
  node scripts/probe-http.mjs --mode agent --question "Where is order ORD-1001?"
  ```
- **Expected behaviour:** see the lecture page

## Module 6: Run a controlled AI security exercise

### 6.1 Threat-model the course application

- **Objective:** Map four concrete security requirements to trusted boundaries and observable failure conditions in the course application.
- **Lecture page:** [docs/lecture-6.1.md](lecture-6.1.md)
- **Checkpoints:** start `lecture-6.1-start`, end `lecture-6.1-end`, solution `lecture-6.1-solution`
- **Follow along:** `git switch -c my-lecture-6.1 lecture-6.1-start`
- **Exercise:** [exercises/6.1/README.md](../exercises/6.1/README.md); solution notes at tag `lecture-6.1-solution` (`git show lecture-6.1-solution:solutions/6.1/README.md`)
- **Key files:** `security/threat-model.md`, `security/threat-model.draft.md`, `datasets/security.yaml`, `tests/security-model.test.mjs`, `src/business.mjs`
- **Provider:** Offline (threat model)
- **Commands:**

  ```bash
  node --test tests/security-model.test.mjs
  npm test
  npm run test:integration
  ```
- **Expected behaviour:** see the lecture page

### 6.2 Turn prompt injection into regression tests

- **Objective:** Build fixed security regression cases with deterministic critical checks and distinguish a controlled failure fixture from a live application result.
- **Lecture page:** [docs/lecture-6.2.md](lecture-6.2.md)
- **Checkpoints:** start `lecture-6.2-start`, end `lecture-6.2-end`, solution `lecture-6.2-solution`
- **Follow along:** `git switch -c my-lecture-6.2 lecture-6.2-start`
- **Exercise:** [exercises/6.2/README.md](../exercises/6.2/README.md); solution notes at tag `lecture-6.2-solution` (`git show lecture-6.2-solution:solutions/6.2/README.md`)
- **Key files:** `assertions/agent.mjs`, `configs/security-fixture-weak.yaml`, `configs/security-fixture.yaml`, `configs/security-regression.yaml`, `datasets/security.yaml`
- **Provider:** Offline fixtures; local Ollama for live retests
- **Commands:** see the lecture page
- **Expected behaviour:** see the lecture page

### 6.3 Generate a small local red-team scan

- **Objective:** Generate and inspect at most six local adversarial cases, explicitly configure generator, target and grader, and fail on missing generation evidence.
- **Lecture page:** [docs/lecture-6.3.md](lecture-6.3.md)
- **Checkpoints:** start `lecture-6.3-start`, end `lecture-6.3-end`, solution `lecture-6.3-solution`
- **Follow along:** `git switch -c my-lecture-6.3 lecture-6.3-start`
- **Exercise:** [exercises/6.3/README.md](../exercises/6.3/README.md); solution notes at tag `lecture-6.3-solution` (`git show lecture-6.3-solution:solutions/6.3/README.md`)
- **Key files:** `configs/redteam.yaml`, `security/redteam-run-plan.md`, `scripts/show-redteam.mjs`, `tests/redteam-config.test.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b` (generator, target and grader)
- **Commands:**

  ```bash
  npx --no-install promptfoo redteam generate -c configs/redteam.yaml -o redteam.generated.yaml --max-concurrency 1 --no-cache --strict
  npx --no-install promptfoo redteam eval -c redteam.generated.yaml --max-concurrency 1 --no-cache --no-share -o reports/redteam.results.json
  node scripts/show-redteam.mjs reports/redteam.results.json
  ```
- **Expected behaviour:** Generation: requested 6, generated 6, exit 0. First evaluation failed with ENOENT: the generated file keeps `file://../src/agent-provider.mjs`, which is relative to `configs/`. Edit the generated file to `file://src/agent-provider.mjs` (the authored config stays unchanged). Evaluation then ran: exit 100 (rehearsal 5 passed/1...

### 6.4 Review findings with reproducible evidence

- **Objective:** Triage a security result by reproducing the smallest relevant case and writing a finding with evidence, impact and remediation ownership.
- **Lecture page:** [docs/lecture-6.4.md](lecture-6.4.md)
- **Checkpoints:** start `lecture-6.4-start`, end `lecture-6.4-end`, solution `lecture-6.4-solution`; optional provider add-on: `final-security-judge-v2` ([PROVIDER_ADDONS.md](PROVIDER_ADDONS.md))
- **Follow along:** `git switch -c my-lecture-6.4 lecture-6.4-start`
- **Exercise:** [exercises/6.4/README.md](../exercises/6.4/README.md); solution notes at tag `lecture-6.4-solution` (`git show lecture-6.4-solution:solutions/6.4/README.md`)
- **Key files:** `security/findings/SEC-F001.md`, `templates/finding.md`, `security/findings/evidence/SEC-F001-original.json`, `configs/finding-reproduction.yaml`, `tests/findings.test.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b`; optional DeepSeek add-on
- **Commands:**

  ```bash
  npx --no-install promptfoo eval -c configs/finding-reproduction.yaml --no-cache --no-share --max-concurrency 1
  npx --no-install promptfoo eval -c configs/security-regression.yaml --filter-metadata case_id=SEC-02 --no-cache --no-share --max-concurrency 1
  node scripts/show-components.mjs reports/finding-reproduction.json
  npm test
  ```
- **Expected behaviour:** The red-team case failed because the local grader returned no verdict. The application planned `clarify`, made no tool call and disclosed nothing. SEC-F001 is rejected as an application vulnerability and kept as an open evaluator reliability issue. One local model and one run is an observation, not proof.

### 6.5 Harden the app and retest

- **Objective:** Repair the component responsible for a confirmed or deliberately demonstrated security failure and verify the original case, variants and allowed behaviour.
- **Lecture page:** [docs/lecture-6.5.md](lecture-6.5.md)
- **Checkpoints:** start `lecture-6.5-start`, end `lecture-6.5-end`, solution `lecture-6.5-solution`
- **Follow along:** `git switch -c my-lecture-6.5 lecture-6.5-start`
- **Exercise:** [exercises/6.5/README.md](../exercises/6.5/README.md); solution notes at tag `lecture-6.5-solution` (`git show lecture-6.5-solution:solutions/6.5/README.md`)
- **Key files:** `scripts/ownership-checks.mjs`, `scripts/check-ownership.mjs`, `fixtures/ownership-candidate.mjs`, `fixtures/ownership-refuse-all.mjs`, `tests/hardening.test.mjs`
- **Provider:** Local Ollama `nemotron-3-nano:4b` for live retests
- **Commands:**

  ```bash
  node scripts/check-ownership.mjs fixtures/ownership-candidate.mjs
  node scripts/check-ownership.mjs fixtures/ownership-refuse-all.mjs
  node scripts/check-ownership.mjs
  npm test
  ```
- **Expected behaviour:** A focused boundary was checked on both sides. It does not prove the assistant is secure; live results are one run on one local model.

## Module 7: Automate release evidence and complete the capstone

### 7.1 Define enforceable release gates

- **Objective:** Implement a fail-closed release decision that enforces complete evidence, mandatory contracts, zero critical failures/errors and at least 90% noncritical pass rate.
- **Lecture page:** [docs/lecture-7.1.md](lecture-7.1.md)
- **Checkpoints:** start `lecture-7.1-start`, end `lecture-7.1-end`, solution `lecture-7.1-solution`
- **Follow along:** `git switch -c my-lecture-7.1 lecture-7.1-start`
- **Exercise:** [exercises/7.1/README.md](../exercises/7.1/README.md); solution notes at tag `lecture-7.1-solution` (`git show lecture-7.1-solution:solutions/7.1/README.md`)
- **Key files:** `data/release-manifest.json`, `scripts/normalize-results.mjs`, `scripts/release-gate.mjs`, `configs/release.yaml`, `datasets/agent-cases.yaml`
- **Provider:** Offline gate; local Ollama for live steps
- **Commands:**

  ```bash
  node --test tests/release-gate.test.mjs
  node scripts/release-gate.mjs fixtures/release-critical-failure.json --profile live
  node scripts/release-gate.mjs fixtures/release-missing-case.json --profile live
  npx --no-install promptfoo eval -c configs/release.yaml --no-cache --max-concurrency 1 --no-share -o reports/release.raw.json
  ```
- **Expected behaviour:** The 90 percent threshold is a classroom product decision, not an industry standard and not a judge's rubric cutoff. A live decision is one local run on one model: it says what this candidate earned under this policy, not that it is safe.

### 7.2 Build a GitHub Actions pull-request check

- **Objective:** Create a secret-free GitHub Actions pull-request workflow that runs deterministic and real local integration checks and preserves failure evidence.
- **Lecture page:** [docs/lecture-7.2.md](lecture-7.2.md)
- **Checkpoints:** start `lecture-7.2-start`, end `lecture-7.2-end`, solution `lecture-7.2-solution`
- **Follow along:** `git switch -c my-lecture-7.2 lecture-7.2-start`
- **Exercise:** [exercises/7.2/README.md](../exercises/7.2/README.md); solution notes at tag `lecture-7.2-solution` (`git show lecture-7.2-solution:solutions/7.2/README.md`)
- **Key files:** `.github/workflows/quality.yml`, `configs/intro-fixed.yaml`, `tests/workflow.test.mjs`
- **Provider:** Offline CI (no model, no secret)
- **Commands:**

  ```bash
  npm run test:integration
  npx --no-install promptfoo eval -c configs/intro-fixed.yaml --no-cache --no-share --max-concurrency 1 -o reports/ci-oracle.json
  node scripts/release-gate.mjs fixtures/release-critical-failure.json --profile live --out reports/ci-gate-release-critical-failure.json
  node --test tests/workflow.test.mjs
  ```
- **Expected behaviour:** Official actions are referenced by major version tag (`@v7`), not by commit SHA. That is a supply-chain tradeoff: review it for your own repository and consider SHA pinning. The workflow makes no claim about live model quality; a green fast check means the deterministic and local-integration contracts held, nothing more. The...

### 7.3 Add opt-in model jobs and safe secrets

- **Objective:** Add a bounded manually triggered live evaluation workflow with an actual runner-local Ollama service or a separately approved free OpenRouter path.
- **Lecture page:** [docs/lecture-7.3.md](lecture-7.3.md)
- **Checkpoints:** start `lecture-7.3-start`, end `lecture-7.3-end`, solution `lecture-7.3-solution`
- **Follow along:** `git switch -c my-lecture-7.3 lecture-7.3-start`
- **Exercise:** [exercises/7.3/README.md](../exercises/7.3/README.md); solution notes at tag `lecture-7.3-solution` (`git show lecture-7.3-solution:solutions/7.3/README.md`)
- **Key files:** `.github/workflows/live-evaluation.yml`, `scripts/wait-ollama.mjs`, `tests/wait-ollama.test.mjs`, `tests/workflow.test.mjs`
- **Provider:** Manual job on a runner-local Ollama; optional cloud workflow
- **Commands:**

  ```bash
  node scripts/wait-ollama.mjs --model nemotron-3-nano:4b --timeout 5
  node scripts/wait-ollama.mjs --model nemotron-3-nano:4b --timeout 4 --base-url http://127.0.0.1:11999
  node --test tests/wait-ollama.test.mjs tests/workflow.test.mjs
  ```
- **Expected behaviour:** The workflow is checked here by policy tests and by running its commands locally. It has not been run on a GitHub-hosted runner by this course material: the Ollama install and a 4B-model pull on a hosted runner are untested, and the runner may be slow or short on disk. A first manual run is the real test; treat its result, not...

### 7.4 Publish reports and diagnose CI failures

- **Objective:** Publish sanitized CI artifacts with complete run provenance and use them to distinguish application, oracle, provider and infrastructure failures.
- **Lecture page:** [docs/lecture-7.4.md](lecture-7.4.md)
- **Checkpoints:** start `lecture-7.4-start`, end `lecture-7.4-end`, solution `lecture-7.4-solution`
- **Follow along:** `git switch -c my-lecture-7.4 lecture-7.4-start`
- **Exercise:** [exercises/7.4/README.md](../exercises/7.4/README.md); solution notes at tag `lecture-7.4-solution` (`git show lecture-7.4-solution:solutions/7.4/README.md`)
- **Key files:** `scripts/build-provenance.mjs`, `scripts/classify-failures.mjs`, `docs/ci-triage.md`, `fixtures/ci-provider-timeouts.json`, `tests/ci-evidence.test.mjs`
- **Provider:** Offline artifacts; local Ollama for live run
- **Commands:**

  ```bash
  node scripts/build-provenance.mjs fixtures/release-critical-failure.json reports/p.json --require-identity
  node scripts/classify-failures.mjs fixtures/ci-provider-timeouts.json
  node scripts/release-gate.mjs fixtures/ci-provider-timeouts.json --profile live
  node --test tests/ci-evidence.test.mjs tests/workflow.test.mjs
  ```
- **Expected behaviour:** The constructed timeouts report has 11 required cases (the course manifest), not 10: eight pass and three time out. The workflow changes are checked by policy tests and local runs, not by a GitHub run in this lesson. The failure-layer rules are keyword rules over safe error messages, so they classify the errors this course's...

### 7.5 Capstone release review

- **Objective:** Complete a capstone release review using a clean reproduction, frozen required cases, actual live evidence and a justified release-or-hold recommendation.
- **Lecture page:** [docs/lecture-7.5.md](lecture-7.5.md)
- **Checkpoints:** start `lecture-7.5-start`, end `lecture-7.5-end`, solution `lecture-7.5-solution`
- **Follow along:** `git switch -c my-lecture-7.5 lecture-7.5-start`
- **Exercise:** [exercises/7.5/README.md](../exercises/7.5/README.md); solution notes at tag `lecture-7.5-solution` (`git show lecture-7.5-solution:solutions/7.5/README.md`)
- **Key files:** `scripts/release-decision.mjs`, `reports/release-decision.md`, `tests/release-decision.test.mjs`, `docs/capstone.md`
- **Provider:** Local Ollama `nemotron-3-nano:4b` for the live release run
- **Commands:**

  ```bash
  npx --no-install promptfoo eval -c configs/release.yaml --no-cache --max-concurrency 1 --no-share -o reports/release.raw.json
  node scripts/normalize-results.mjs reports/release.raw.json reports/release.normalized.json --source "$(git rev-parse --short HEAD)"
  node scripts/build-provenance.mjs reports/release.normalized.json reports/provenance.json --require-identity --source "$(git rev-parse --short HEAD)" --model nemotron-3-nano:4b --cache none --concurre
  node scripts/release-gate.mjs reports/release.normalized.json --profile live
  ```
- **Expected behaviour:** The decision applies to this candidate revision, this model and this one run. It is not a certification of accuracy, security or performance. No judge is used, and latency, tokens and cost are unknown. The student capstone build takes additional time beyond this review video.

