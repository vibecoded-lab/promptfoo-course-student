# Exercise 3.3: decide a verdict, then check both oracles

1. Add a case to `datasets/oracle-cases.json`: a conforming response followed by a trailing newline (`...}\n`).
2. Decide the reviewed verdict first, from the contract, before running anything. Write your reason down.
3. Run `npm run check:agreement`. If either oracle disagrees with your verdict, decide whether the oracle or your verdict is wrong. Do not edit the verdict to match the output without a reason.
4. Run `npm run test:python` and `npm test`.
