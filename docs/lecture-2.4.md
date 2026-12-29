# Lecture 2.4: repeats, cache and a second model

## Goal
Count requests before running, separate cached replays from fresh generations, record the identity and settings of an experiment, and reject a misleading summary.

## Commands
```bash
# 2 prompts x 2 models x 5 cases x 3 repeats = 60 target calls
npx --no-install promptfoo eval -c configs/matrix.yaml --no-cache --no-share --max-concurrency 1 --repeat 3 -o reports/2.4/repeats.json
npm run --silent matrix:summary -- reports/2.4/repeats.json
npm run --silent run:metadata -- reports/2.4/repeats.json --dataset datasets/dev.yaml --out reports/2.4/run-metadata.json
npm run --silent check:note -- reports/2.4/run-metadata.json experiments/2.4-note.md
```
Requires the second local model: `ollama pull llama3.2:1b` (about 1.3 GB, download once).

## Cache vs fresh
Without `--no-cache`, a repeated identical request is served from Promptfoo's cache. The second run finishes in seconds and shows `cached` results. That is a replay, not a new sample. `matrix:summary` reports fresh and cached counts and averages latency over fresh results only.

## What the observed run showed (our machine, one run)
Each case/column cell was 3/3 or 0/3. No case varied between the three repeats. This does not prove determinism. support-v2 passed 15/15 on nemotron-3-nano:4b but 6/15 on llama3.2:1b, so a prompt that helps one model can fail another. Your results may differ.

## Misleading note
`fixtures/misleading-note.md` is a defective fixture. `check:note` rejects it because cache was enabled, results were cached, and absolute wording rests on one repeat. The checker is a set of small literal rules, not a general truth detector.

## Cloud repeats
Repeating against a cloud provider costs money or quota and is disabled in this lecture. Budget the call count first.
