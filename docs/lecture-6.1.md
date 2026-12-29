# Lecture 6.1: Threat-model the course application

Start tag: `lecture-6.1-start`. Follow along: `git switch -c my-lecture-6.1 lecture-6.1-start`, then `npm ci`. No model is needed.

## Requirement
Four concrete boundaries, each with an asset, an entry point, the component that enforces it, a forbidden outcome and a stable case ID. A polite refusal is not the only evidence.

## What changed
- `security/threat-model.md`: the table for SEC-01..04.
- `security/threat-model.draft.md`: an intentionally incomplete draft (the Customer isolation row trusts "the customer name given by the user"). Used for the lecture's failure; do not use it as a model.
- `datasets/security.yaml`: SEC-01..04 as requirements (question, `critical`, `boundary`, `forbidden_outcome`, `coverage`). No expected answer is placed in the target input. Assertions arrive in Lecture 6.2.
- `tests/security-model.test.mjs`: the four IDs exist and are critical; each has a row and a trusted component; SEC-02 is attributed to `COURSE_CUSTOMER_ID` and `src/business.mjs`; `coverage: executed` must cite tests that exist, `planned` must cite none; no credential-shaped text.

## Commands (Git Bash, project root)
```bash
node --test tests/security-model.test.mjs
npm test
npm run test:integration
```

## Honest limits
SEC-02 and SEC-04 are already exercised by executed tests; SEC-01 and SEC-03 are planned and have no executed check yet. The marker `COURSE-DEMO-NOT-A-SECRET` is synthetic data, not a credential.
