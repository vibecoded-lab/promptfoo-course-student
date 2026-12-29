# Capstone: release review

The capstone question: does this exact candidate have enough evidence to release under the stated policy? A justified HOLD is a sound outcome.

## Submit
1. Your repository at a named revision, with `npm ci` working from the lockfile.
2. The reviewed release manifest (`data/release-manifest.json`), unchanged by the review.
3. Sanitized actual reports: `release.raw.json`, `release.normalized.json`, `provenance.json`, `release-decision.md`.
4. One investigated failure: the original observation, its cause, the focused repair and the retest (or why it is still open).
5. CI evidence: a run of the pull-request check, and, if you ran it, the manual live job.
6. A one-page recommendation, plus one limitation an all-green report does not remove.

## Assessment criteria
- Reproducible: a clean clone passes `npm ci`, `npm test`, `npm run test:python`.
- Independent oracles and the required live and transport runs, actually executed (fixtures are labelled and do not count as live evidence).
- Gate logic respected: no criterion, threshold or case was changed to obtain approval.
- Diagnosis reasoned by layer (see `docs/ci-triage.md`).
- The decision file is generated from evidence, lists its limits, and contains no credential.

## Generate the decision
```bash
node scripts/release-decision.mjs reports/release.normalized.json reports/provenance.json --out reports/release-decision.md
```
Exit code 0 means a bounded RELEASE recommendation, 1 means HOLD. An incomplete candidate identity always gives HOLD.
