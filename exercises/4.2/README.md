# Exercise 4.2: extend the reviewed references

Start from `lecture-4.2-end`.

1. Add a reviewed case whose reference set has two relevant IDs (for example a question about returning a damaged item). Decide the reference IDs before running anything.
2. Add a unit test with the expected precision@2 and recall@2 worked out by hand.
3. Run the retrieval config and note which metric exposes a problem and which does not.
4. Explain in two sentences why an empty reference set uses `null` metrics instead of 0 or 1.

Do not change `datasets/retrieval-holdout.yaml`.
