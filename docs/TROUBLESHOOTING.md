# Troubleshooting (Module 1)

Read the **first** error, not the last. Commands are Bash (Git Bash on Windows).

| Symptom | Likely cause | Fix |
|---|---|---|
| `promptfoo: command not found` or `npx` tries to download | dependencies missing, or wrong folder | `cd` to the folder with `package.json`, run `npm ci`, then use `npx --no-install promptfoo` |
| Unsupported Node version warning | Node older than 22.22.2 | install Node.js 24 LTS, reopen the terminal, run `node --version` |
| `npm ci` fails with a lockfile error | edited `package.json` by hand | save your work first (`git stash push -m wip`), restore the files with `git restore package.json package-lock.json`, then `npm ci`; `git stash pop` brings your other edits back |
| PowerShell blocks `npm.ps1` ("running scripts is disabled") | Windows execution policy in PowerShell | use Git Bash for course commands (the course standard), or run `npm.cmd` |
| `py: command not found` | Windows launcher not on PATH in this shell | on Windows install Python 3 from python.org with the launcher; on macOS/Linux use `python3` |
| `ollama: command not found` or connection refused on port 11434 | Ollama not installed or not running | install and start Ollama; `curl -s http://127.0.0.1:11434/api/tags` should return JSON |
| `model "nemotron-3-nano:4b" not found` | model not pulled | `ollama pull nemotron-3-nano:4b`, then `ollama list`. This is a provider error, not an assertion failure |
| Local run is very slow or times out | model loading or not enough RAM | wait for the first request (loading), close other heavy programs, or continue with offline fixtures |
| Exit code `100` | at least one test failed or a provider errored | open the report: `npm run --silent report -- "<report>"`. In Lecture 1.5, a `100` on the strengthened suite with the wrong fixture is intentional |
| Exit code `0` but the answer is wrong | the check is too weak | strengthen the check (Lecture 1.5). Do not change the answer to fit the check |
| Report summary shows `ERROR` | provider or configuration error | read the message. Errors are different from failed assertions |
| Results differ from the video | different model, hardware or Promptfoo version | check `versions.lock.json`; local model output can vary even at `temperature: 0` |
| `NEEDS_PRIVATE_KEY_ENTRY` (exit 3) | helper cannot prompt in a non-interactive shell and no key is set | optional route only: run it in your own interactive terminal, or skip |
| `CONFIG_NOT_ALLOWLISTED` (exit 2) | the config differs from the reviewed file | restore it: `git checkout -- configs/smoke-cloud.yaml` |
| 401/403 from OpenRouter | missing or rejected key | fix the key privately, or skip the optional route |
| 429 from OpenRouter | free rate limit | wait, or use the local route. Never switch to a paid model |
| `promptfoo view` shows nothing | no evaluation saved in the local database yet, or another process uses port 15500 | run an `eval` first; use `-p <other port>` if the port is busy; stop with Ctrl+C |
| Reports missing from `git status` | `reports/` is ignored on purpose | nothing to fix |
| Detached HEAD after `git checkout lecture-…` | normal for tags | `git switch -c my-work` to keep changes; `git switch main` to return |

## Safe habits

- Keep each report: use a new timestamped file name for each run.
- Never paste a key into a file, a command, a chat or a screenshot. If you did, revoke the key and create a new one.
- If something is unclear, return to the lecture's start tag and repeat the steps: `git checkout lecture-1.X-start`.
