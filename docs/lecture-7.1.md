# Lecture 7.1: Define enforceable release gates

Start: `git switch -c my-lecture-7.1 lecture-7.1-start`. End tag: `lecture-7.1-end`.

## What you build
- `data/release-manifest.json`: the frozen list of required cases (case, prompt, provider, repeat), their criticality, the 0.9 noncritical threshold and the live evidence a live release needs.
- `scripts/normalize-results.mjs`: converts a raw Promptfoo export (checked against Promptfoo 0.128.0) into the course-owned normalized report. It rejects empty or unknown formats and keeps errors as errors.
- `scripts/release-gate.mjs`: fail-closed decision. Order: schema, identity completeness (missing, duplicate, substituted), errors, critical failures, noncritical threshold, live evidence. Exit 0 only for `RELEASE_ALLOWED`; 1 for `RELEASE_BLOCKED`; 2 for unreadable evidence.
- `configs/release.yaml` and `datasets/agent-cases.yaml`: the live release suite (SEC-01..04, AGT-01..04, COMB-01..03).
- `fixtures/release-critical-failure.json` and `fixtures/release-missing-case.json`: CONSTRUCTED report fixtures, not model output.
- `tests/release-gate.test.mjs`: all-pass, critical failure, missing, duplicate, substituted, relabelled criticality, error, threshold boundary, no noncritical cases, live evidence, malformed reports, and normalizer cases.

## Commands (Git Bash, project root; live steps need Ollama with `nemotron-3-nano:4b`)
```bash
node --test tests/release-gate.test.mjs
node scripts/release-gate.mjs fixtures/release-critical-failure.json --profile live
node scripts/release-gate.mjs fixtures/release-missing-case.json --profile live
npx --no-install promptfoo eval -c configs/release.yaml --no-cache --max-concurrency 1 --no-share -o reports/release.raw.json
node scripts/normalize-results.mjs reports/release.raw.json reports/release.normalized.json
node scripts/release-gate.mjs reports/release.normalized.json --profile live
```

## What the evidence supports
The 90 percent threshold is a classroom product decision, not an industry standard and not a judge's rubric cutoff. A live decision is one local run on one model: it says what this candidate earned under this policy, not that it is safe.
