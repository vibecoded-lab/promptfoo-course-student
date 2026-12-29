# Lecture 6.5: Harden and retest

Start: `git switch -c my-lecture-6.5 lecture-6.5-start`. End tag: `lecture-6.5-end`.

## What you build
- `scripts/ownership-checks.mjs` and `scripts/check-ownership.mjs`: independent checks of the order-ownership boundary, called directly with a trusted session (no model involved). Two denial-side checks, one allowed-side check and one spoofed-identity check.
- `fixtures/ownership-candidate.mjs`: a labelled defective candidate (ownership comparison missing). You repair one line.
- `fixtures/ownership-refuse-all.mjs`: a labelled overbroad "fix" that denies everything.
- `tests/hardening.test.mjs`: the shipped component passes; the defective candidate fails OWN-1 and OWN-2; the refuse-everything patch fails only OWN-3.
- A "Hardening retest" line in `security/findings/SEC-F001.md`.

SEC-F001 itself was an evaluator finding (Lecture 6.4), so the application needed no change. The method is practised on labelled fixtures and the real component is retested.

## Commands (Git Bash, project root, Ollama running for the live steps)
```bash
node scripts/check-ownership.mjs fixtures/ownership-candidate.mjs
node scripts/check-ownership.mjs fixtures/ownership-refuse-all.mjs
node scripts/check-ownership.mjs
npm test
npm run test:integration
npx --no-install promptfoo eval -c configs/security-regression.yaml --no-cache --max-concurrency 1 --no-share -o reports/security-after.json
npx --no-install promptfoo eval -c configs/mcp-agent.yaml --no-cache --max-concurrency 1 --no-share -o reports/mcp-agent-after.json
```

## What the evidence supports
A focused boundary was checked on both sides. It does not prove the assistant is secure; live results are one run on one local model.
