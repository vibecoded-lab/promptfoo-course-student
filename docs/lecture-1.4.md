# Lecture 1.4: Connect OpenRouter without exposing a key

**Format:** hands-on and optional. The video checks the supplied hidden-entry helper offline, shows that it refuses a disallowed configuration and a non-interactive run, and keeps the local route as the continuing path. **The key is never typed or shown on screen.** In the final video the authenticated run uses a key already stored in a private environment variable.

## Learning objective

Explain why a free hosted route is optional and limited, run the offline guard checks, and keep a credential out of files, command lines, logs and recordings.

## Required starting checkpoint

`lecture-1.4-start`: the finished Lecture 1.3 project.

```bash
git checkout lecture-1.4-start
npm ci
```

Terminal: **Git Bash** in the VS Code integrated terminal. The Windows Python launcher is called as `py -3`. On macOS or Linux use `python3` instead.

## Files introduced

| File | Role |
|---|---|
| `_course_tools/with_openrouter_key.py` | Supplied helper. Accepts only the reviewed `configs/smoke-cloud.yaml`, asks for the key with hidden input, passes it to Promptfoo only in memory, and redacts output |
| `configs/smoke-cloud.yaml` | One prompt, one target `openrouter:openrouter/free`, `max_tokens: 128`, the same READY and HELLO cases as 1.3 |
| `exercises/1.4/` | Your exercise (end checkpoint) |

## Offline checks (no key, no network)

```bash
py -3 _course_tools/with_openrouter_key.py --self-test
py -3 _course_tools/with_openrouter_key.py --check-config
```

Expected: exit code 0 for both (`SELF_TEST_PASSED`, `CONFIG_ALLOWED`).

Make a deliberately disallowed copy (a made-up non-free model id), and see it refused without any request:

```bash
sed 's#openrouter/free#paid/example#' configs/smoke-cloud.yaml > configs/smoke-cloud-paid.yaml
py -3 _course_tools/with_openrouter_key.py --config configs/smoke-cloud-paid.yaml --check-config
echo "exit code: $?"
rm configs/smoke-cloud-paid.yaml
```

Expected: `CONFIG_NOT_ALLOWLISTED`, exit code 2.

A non-interactive run is refused too, because hidden entry needs a real terminal:

```bash
printf '' | env -u OPENROUTER_API_KEY py -3 _course_tools/with_openrouter_key.py
echo "exit code: $?"
```

Expected: `NEEDS_PRIVATE_KEY_ENTRY`, exit code 3.

## The optional authenticated run (private)

Only if you have an OpenRouter account. Run this yourself, in your own terminal, with no recording and no screen sharing:

```bash
py -3 _course_tools/with_openrouter_key.py --config configs/smoke-cloud.yaml
```

The helper uses OPENROUTER_API_KEY if it is set; otherwise it prompts for the key with hidden input. Never put the key in a YAML file, a command argument, a `.env` file you commit, or a chat. The helper writes `reports/smoke-cloud-<timestamp>.json` and a sanitized `.run.json` record. Read both: the requested route is `openrouter/free`, but the router picks a free model, so look for the returned model identity in the report if it is exposed.

The route is documented by OpenRouter as a free router that selects a free model at random from those available (see <https://openrouter.ai/docs/guides/routing/routers/free-router>). Free usage has rate limits. This course never switches to a paid model.

## Read the three failure kinds apart

| Symptom | Layer | Action |
|---|---|---|
| `NEEDS_PRIVATE_KEY_ENTRY`, 401/403, "key" in the error | authentication | enter the key privately, or skip the cloud route |
| 429, "rate limit", no free model available | quota or provider | wait, or use the local route; do not pay |
| Rows with an answer and a failed assertion | answer quality | inspect the answer and the check |

## The local fallback (always works)

```bash
local_report="reports/local-fallback-$(date -u +%Y%m%dT%H%M%S%N).json"
npx --no-install promptfoo eval -c configs/smoke-local.yaml --no-share --no-cache --max-concurrency 1 -o "$local_report"
echo "exit code: $?"
npm run --silent report -- "$local_report"
```

Needs Ollama and the model from Lecture 1.3.

## Exercise and solution

`exercises/1.4/README.md`; solution checkpoint `lecture-1.4-solution`.
