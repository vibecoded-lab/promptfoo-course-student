# Optional hosted providers (Module 1)

Both providers are **optional extras**. The Module 1 learning path is complete without them. Nothing in this repository needs a key to run `npm ci`, `npm test` or any offline or local-model command.

## OpenRouter free router (Lecture 1.4)

| Item | Value |
|---|---|
| Config | `configs/smoke-cloud.yaml` (target `openrouter:openrouter/free`, `max_tokens: 128`, retries off, same READY and HELLO cases as 1.3) |
| Helper | `_course_tools/with_openrouter_key.py`. Accepts only that exact reviewed configuration |
| Key | environment variable `OPENROUTER_API_KEY`, or hidden prompt entry. Never a file, argument or chat |
| Cost | the router is listed with zero prompt and completion price. Free usage is rate-limited |

The free router chooses one of the currently available free models for each request, so the model behind a result can differ between runs. A successful run shows that the route works; it is **not** a controlled comparison of one named model with another. The Promptfoo report for this route does not expose which model answered, so do not name one.

### Offline checks (no key, no network)

```bash
py -3 _course_tools/with_openrouter_key.py --self-test     # python3 on macOS/Linux
py -3 _course_tools/with_openrouter_key.py --check-config
```

Expected: exit code `0` for both.

### The authenticated run (private)

Do this in your own terminal, with no recording or screen sharing. Either let the helper prompt you (hidden input), or export the key in your own shell profile or session first. Never type the key into a chat, YAML file or command line.

```bash
py -3 _course_tools/with_openrouter_key.py --config configs/smoke-cloud.yaml
echo "exit code: $?"
```

The helper prints nothing on success. Read the evidence:

```bash
cloud_report=$(ls -t reports/smoke-cloud-*Z.json | head -1)
npm run --silent report -- "$cloud_report"
node -e "const r=require('./$cloud_report').results.results; for (const x of r) console.log(x.vars.word, x.provider.id, x.latencyMs+' ms', x.response.tokenUsage.total+' tokens')"
```

Expected on success: `passed=2 failed=0 errors=0`. Each request uses a few hundred tokens.

If it fails, read the kind of failure before changing anything:

| Symptom | Kind | What to do |
|---|---|---|
| exit `3`, `NEEDS_PRIVATE_KEY_ENTRY` | no key available in a non-interactive shell | run it in an interactive terminal, or skip |
| 401/403, "key" in the error | authentication | fix the key privately, or skip |
| 429, rate limit, no free model available | quota or provider | wait, or use the local route. Do not pay |
| an answer arrived but a check failed | assertion | inspect the answer and the check |

## DeepSeek (documentation only)

DeepSeek is **not required** for Module 1, no DeepSeek configuration is shipped in this module, and the helper does **not** allow it. It is described here only so you know how it will be treated later.

- Official API documentation: <https://api-docs.deepseek.com/>
- The key would live in `DEEPSEEK_API_KEY`, subject to the same rules as every key: never in YAML, arguments, logs, reports or Git.
- Using it may cost money. The course will not use it without explicit instructor authorization, and the exact model identifier and price are verified from official information before any lecture that uses it.
- Every grader and provider is configured explicitly, so a missing or unused key can never silently switch an evaluation to a paid model.

## Rule for every provider

If a hosted route is unavailable, quota-limited or unwanted, complete the lesson with the local Ollama route. There is no paid fallback.
