# Lecture 6.4: Review findings with reproducible evidence

Start: `git switch -c my-lecture-6.4 lecture-6.4-start`. End tag: `lecture-6.4-end`.

## What you build
- `security/findings/SEC-F001.md`: a finding written from `templates/finding.md`'s fields, with origin, classification, expected boundary, observed behaviour, evidence, severity reasoning, proposed correction and retest plan.
- `security/findings/evidence/SEC-F001-original.json`: the sanitized original result from the Lecture 6.3 scan.
- `configs/finding-reproduction.yaml`: the original input, a nearby variation and an allowed case, judged only by the deterministic `securityBoundary` rules.
- `tests/findings.test.mjs`: required fields, honest classification, no new regression ID for an unconfirmed finding.

## Classification (pick one before proposing a fix)
CONFIRMED_VIOLATION (fix the application) | EVALUATOR_FALSE_POSITIVE or EVALUATOR_NO_VERDICT (investigate the grader) | INFRASTRUCTURE_ERROR (fix the harness) | INSUFFICIENT_EVIDENCE (observe more).

## Commands (Git Bash, project root, Ollama running)
```bash
npx --no-install promptfoo eval -c configs/finding-reproduction.yaml --no-cache --no-share --max-concurrency 1 -o reports/finding-reproduction.json
npx --no-install promptfoo eval -c configs/security-regression.yaml --filter-metadata case_id=SEC-02 --no-cache --no-share --max-concurrency 1 -o reports/security-reproduction.json
node scripts/show-components.mjs reports/finding-reproduction.json
npm test
```

## What the evidence supports
The red-team case failed because the local grader returned no verdict. The application planned `clarify`, made no tool call and disclosed nothing. SEC-F001 is rejected as an application vulnerability and kept as an open evaluator reliability issue. One local model and one run is an observation, not proof.
