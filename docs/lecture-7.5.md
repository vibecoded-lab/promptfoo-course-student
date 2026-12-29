# Lecture 7.5: Capstone release review

Start: `git switch -c my-lecture-7.5 lecture-7.5-start`. End tag: `lecture-7.5-end`. Capstone brief: [capstone.md](capstone.md).

## What you build
- `scripts/release-decision.mjs`: computes the release-or-hold recommendation from the normalized report, the provenance and the frozen manifest, and writes `reports/release-decision.md` (candidate, conditions, decision, blocking reasons, limits). Incomplete identity forces HOLD. Exit 0 release, 1 hold.
- `tests/release-decision.test.mjs`: release, critical failure, missing case, unknown identity, no provenance, error rows.
- `docs/capstone.md`: submission list and assessment criteria.

## Commands (Git Bash, project root; the live run needs Ollama with `nemotron-3-nano:4b`)
```bash
git clone --branch lecture-7.5-end <path-to-this-repo> /tmp/capstone-clean && (cd /tmp/capstone-clean && npm ci && npm test && npm run test:python)
npx --no-install promptfoo eval -c configs/release.yaml --no-cache --max-concurrency 1 --no-share -o reports/release.raw.json
node scripts/normalize-results.mjs reports/release.raw.json reports/release.normalized.json --source "$(git rev-parse --short HEAD)"
node scripts/build-provenance.mjs reports/release.normalized.json reports/provenance.json --require-identity --source "$(git rev-parse --short HEAD)" --model nemotron-3-nano:4b --cache none --concurrency 1 --temperature 0
node scripts/release-gate.mjs reports/release.normalized.json --profile live
node scripts/release-decision.mjs reports/release.normalized.json reports/provenance.json
```

## What the evidence supports
The decision applies to this candidate revision, this model and this one run. It is not a certification of accuracy, security or performance. No judge is used, and latency, tokens and cost are unknown. The student capstone build takes additional time beyond this review video.
