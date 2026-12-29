# Exercise 7.2

A workflow step is written as:

```yaml
- run: npx --no-install promptfoo eval -c configs/intro-fixed.yaml -o reports/ci-oracle.json || true
```

1. Explain what failure this hides, and why a green check would then be misleading.
2. Propose a change that keeps the report when the command fails, while the run still fails.
3. Add a test to `tests/workflow.test.mjs` that fails if any step contains `|| true`, `continue-on-error`, or a `set +e` without an explicit exit-code assertion.
