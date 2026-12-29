# Lecture 7.4: Publish reports and diagnose CI failures

Start: `git switch -c my-lecture-7.4 lecture-7.4-start`. End tag: `lecture-7.4-end`.

## What you build
- `scripts/build-provenance.mjs`: writes `provenance.json` from a normalized report plus the run context. Missing values are `"unknown"`, never 0. `--require-identity` exits 1 when the source revision or model is unknown.
- `scripts/classify-failures.mjs`: assigns each non-passing row to a failure layer (infrastructure, response_contract, judge_error, assertion_failure, unclassified_error). Diagnostic only; the gate decides.
- `docs/ci-triage.md`: the artifact inventory and the triage table.
- Workflow updates: the live workflow passes `--source "$GITHUB_SHA"`, builds provenance, writes the decision and a triage table, and uploads six named files under a run-identified artifact name; the quality workflow uses a run-identified artifact name.
- `fixtures/ci-provider-timeouts.json`: CONSTRUCTED report with three provider timeouts, not model output.
- `tests/ci-evidence.test.mjs` and two more workflow policy tests.

## Commands (Git Bash, project root)
```bash
node scripts/build-provenance.mjs fixtures/release-critical-failure.json reports/p.json --require-identity   # exit 1: identity unknown
node scripts/classify-failures.mjs fixtures/ci-provider-timeouts.json
node scripts/release-gate.mjs fixtures/ci-provider-timeouts.json --profile live                            # blocked
node --test tests/ci-evidence.test.mjs tests/workflow.test.mjs
```

## What the evidence supports
The constructed timeouts report has 11 required cases (the course manifest), not 10: eight pass and three time out. The workflow changes are checked by policy tests and local runs, not by a GitHub run in this lesson. The failure-layer rules are keyword rules over safe error messages, so they classify the errors this course's providers produce and will not recognize every real message. Normalized reports do not keep response traces, so retrieval or tool failures cannot be separated from assertion failures here; use the raw export for that.
