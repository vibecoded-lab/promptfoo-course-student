# Exercise 2.5: write a regression report

1. Save your own baseline (`--repeat 1`, `--no-cache`) before editing anything, and a manifest with `run:metadata`.
2. Make one small change to `prompts/support-v2.txt` (for example, remove the shipping rule). Run the candidate and compare.
3. Pick one changed row. In `reports/regression-triage.md` write: what you observed (both outputs), one alternative explanation, and the smallest isolating rerun.
4. Restore the prompt, run a repaired report under a new name, and compare it with the baseline.
5. If nothing regressed, say so. Do not repeat the run until something fails.
