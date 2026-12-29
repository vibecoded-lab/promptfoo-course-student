# Exercise 2.4: budget a repeated experiment

1. Calculate the target calls for 2 prompts x 3 models x 5 cases x 5 repeats. Write the formula and the answer.
2. Design a smaller local run (at most 40 calls) that still answers: "does support-v2 stay at 5/5 on nemotron-3-nano:4b across repeats?" State which dimensions you reduce.
3. Run it with `--no-cache --repeat <n> --filter-first-n <k>` and produce metadata with `npm run --silent run:metadata`.
4. Write `experiments/my-note.md` and run `check:note`. Make it pass honestly.
5. Explain why running the same command twice with the cache on cannot show variability.
