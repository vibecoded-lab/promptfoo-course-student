# Lecture 7.2: Build a GitHub Actions pull-request check

Start: `git switch -c my-lecture-7.2 lecture-7.2-start`. End tag: `lecture-7.2-end`.

## What you build
- `.github/workflows/quality.yml`: runs on pull requests and pushes to `main`, with `permissions: contents: read`, a 15-minute timeout, Node 24 and Python 3.12. Steps: `npm ci`, `npm test`, `npm run test:python`, `npm run test:integration`, a fixture oracle (`configs/intro-fixed.yaml`, no model), a check that the release gate blocks the two constructed bad reports (exit code exactly 1), and an `if: always()` upload of `reports/ci-*.json` kept 7 days.
- `tests/workflow.test.mjs`: policy tests for the workflow file (least privilege, timeout, no secrets, no `pull_request_target`, no `continue-on-error`, step order, always-upload).
- README: states what the fast check covers and does not cover.

## Commands (Git Bash, project root)
```bash
npm run test:integration
npx --no-install promptfoo eval -c configs/intro-fixed.yaml --no-cache --no-share --max-concurrency 1 -o reports/ci-oracle.json
node scripts/release-gate.mjs fixtures/release-critical-failure.json --profile live --out reports/ci-gate-release-critical-failure.json
node --test tests/workflow.test.mjs
```

## What the evidence supports
Official actions are referenced by major version tag (`@v7`), not by commit SHA. That is a supply-chain tradeoff: review it for your own repository and consider SHA pinning. The workflow makes no claim about live model quality; a green fast check means the deterministic and local-integration contracts held, nothing more. The local rehearsal and the policy test are not proof of a GitHub run: check the repository's Actions history.
