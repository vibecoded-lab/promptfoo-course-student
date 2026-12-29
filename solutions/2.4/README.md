# Solution 2.4

1. 2 x 3 x 5 x 5 = 150 target calls (no graders, no retries).
2. Keep one prompt and one model, use all 5 cases and 8 repeats: 1 x 1 x 5 x 8 = 40 calls. Reduced dimensions: prompt count (1 instead of 2), models (1 instead of 3).
   `npx --no-install promptfoo eval -c configs/matrix.yaml --no-cache --no-share --max-concurrency 1 --repeat 8 --filter-providers local-nemotron --filter-prompts support-v2 -o reports/2.4/mine.json`
   (If a filter flag is missing in your Promptfoo version, check `promptfoo eval --help`.) Check `planned_calls` equals `actual_results`.
3. `npm run --silent run:metadata -- reports/2.4/mine.json --dataset datasets/dev.yaml`.
4. A passing note states the count, that the run was fresh (`--no-cache`), the observed pass counts, and that a small sample does not prove determinism. Avoid "always", "never", "guarantee", "proves".
5. With the cache on, the second identical command replays stored responses, so it returns the same text by construction; it adds no information about the model.
