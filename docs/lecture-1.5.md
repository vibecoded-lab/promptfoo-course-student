# Lecture 1.5: Read results and fix your first failure

**Format:** hands-on. Trace one requirement through the input, the response (or provider error) and the assertion result, using real report rows.

## Required starting checkpoint

`lecture-1.5-start`: the finished Lecture 1.4 project.

```bash
git checkout lecture-1.5-start
npm ci
```

Terminal: **Git Bash** in the VS Code integrated terminal.

## Files introduced

| File | Role |
|---|---|
| `src/fixture-provider.mjs` | Fixture provider with two named modes: `wrong-policy` (a deliberately wrong 14-day answer) and `correct-policy` |
| `configs/intro.yaml` | Weak oracle: `contains: return`, wrong-policy mode |
| `configs/intro-fixed.yaml` | Strengthened oracle (`30 days`, `unopened`, `receipt`, `does not guarantee`), correct-policy mode |
| `configs/smoke-local.yaml` | The 1.3 READY/HELLO cases plus one policy-aware case (needs Ollama) |

The fixtures are labelled test data, not live model output. Only `smoke-local.yaml` calls the local model.

## Three fixture runs (offline)

Use a unique report for every run.

```bash
t=$(date -u +%Y%m%dT%H%M%S)
npx --no-install promptfoo eval -c configs/intro.yaml --no-share --no-cache --max-concurrency 1 -o "reports/1.5-weak-wrong-$t.json"
echo "exit code: $?"
```

Expected: exit 0. The weak check passes a wrong 14-day answer.

Copy the suite, switch the copy to the wrong mode and run the strengthened checks:

```bash
sed 's/mode: correct-policy/mode: wrong-policy/' configs/intro-fixed.yaml > configs/intro-fixed.wrong.yaml
npx --no-install promptfoo eval -c configs/intro-fixed.wrong.yaml --no-share --no-cache --max-concurrency 1 -o "reports/1.5-strong-wrong-$t.json"
echo "exit code: $?"
rm configs/intro-fixed.wrong.yaml
```

Expected: exit 100. The check caught the wrong answer.

```bash
npx --no-install promptfoo eval -c configs/intro-fixed.yaml --no-share --no-cache --max-concurrency 1 -o "reports/1.5-strong-correct-$t.json"
echo "exit code: $?"
```

Expected: exit 0.

Read any report as rows:

```bash
npm run --silent report -- "reports/1.5-strong-wrong-$t.json" --full
```

Promptfoo exits 100 for failed assertions and also for provider errors. Read the `FAIL` and `ERROR` labels, not just the exit code.

The full TechMart policy also covers the unopened or unused condition and proof of purchase, and a request does not guarantee a refund. That is why the strengthened suite checks more than the number of days.

## Report viewer

`npx --no-install promptfoo view -n` starts the local results server (`-n` stops it opening a browser by itself) and prints the address, normally `http://localhost:15500`. Open the page for the evaluation you just ran. The data stays on your machine. Stop the server with Ctrl+C, or `kill %1` if you started it with `&`.

How to read the page:

- **Matrix.** One row per test case, one column per prompt/provider output. The variables are on the left.
- **Header of each column.** Pass rate, number of requests and assertions, and, where the provider reports them, tokens, average latency and tokens per second. The fixture provider reports no tokens.
- **Cells.** The generated response, a PASS or FAIL badge with its score, and the failing assertion in red (for example `Expected output to contain "30 days"`).
- **Investigating a failure.** Use the **Failures** filter, read the red assertion, compare it with the response, then decide whether the model, the input or the check is wrong.

The terminal summary script remains the quick path; the viewer is the visual one.

## Local policy-aware case (needs Ollama)

`smoke-local.yaml` now uses labelled prompts (`word` and `policy`) so each test targets one prompt. Run it as in Lecture 1.3 and read the three rows. This is live model output and can vary between runs.

## Exercise and solution

`exercises/1.5/README.md`; solution checkpoint `lecture-1.5-solution`.
