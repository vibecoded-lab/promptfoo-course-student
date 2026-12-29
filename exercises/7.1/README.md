# Exercise 7.1

Using `data/release-manifest.json` and `scripts/release-gate.mjs`:
1. A report has ten noncritical cases with nine passing, all mandatory deterministic checks pass, and one critical ownership failure. State the decision.
2. A report has no critical failure but a required case is missing, and every present row passes. State the decision.
3. For each, name the blocking reason the gate should print, and say why a percentage over the present rows cannot authorize release.
Write both as tests in `tests/release-gate.test.mjs` using constructed rows.
