# Provider add-on segments (Lectures 2.4, 3.5, 4.3, 5.3, 6.4)

These lecture segments compare the local model with DeepSeek flash on the same cases, prompts and assertions. They are **optional paid extensions**: the core course runs on local Ollama with no API cost. Provider selection, switching and costs are explained in [PROVIDERS.md](PROVIDERS.md).

Setup (once, Git Bash, package root): `git switch -c my-provider-addons final-provider-switch` (6.4 judge: `final-security-judge-v2`), then `npm ci`. Put `DEEPSEEK_API_KEY` in your own shell environment or an untracked `.env`; never in YAML or on a command line. Without a key, run only the `local-*` provider by using a single-name `--filter-providers`.

Results are single observations from real runs on 2026-12-30, not pass rates. OpenRouter results shown in the videos are **historical** (a free-tier daily 429 stopped new runs): see [final-results/openrouter-rate-limit-2026-12-30.md](final-results/openrouter-rate-limit-2026-12-30.md).

| Lecture | Config | Command (after `mkdir -p reports/<dir>`) | Observed in the video |
|---|---|---|---|
| 2.4 | `configs/providers-compare.yaml`, `configs/providers-compare-normalized.yaml` | `npx --no-install promptfoo eval --no-cache --no-share --max-concurrency 1 --filter-providers "local-nemotron\|deepseek-flash" -c configs/providers-compare.yaml -o reports/providers/live-compare.json` | Nemotron 4/5 (POL-01 fails), DeepSeek 5/5; normalized: both 5/5 |
| 3.5 | `configs/judge-calibration.yaml` (Nemotron judge), `configs/judge-deepseek.yaml` | `npx --no-install promptfoo eval --no-cache --no-share --max-concurrency 1 -c configs/judge-deepseek.yaml -o reports/judges/live-deepseek.json`, then `node scripts/calibrate-judge.mjs reports/judges/live-deepseek.json --labels datasets/calibration.yaml` | Nemotron 7/11 agreement (4 false acceptances), DeepSeek 11/11 |
| 4.3 | `configs/rag-providers.yaml` | `... --filter-providers "rag-local-nemotron\|rag-deepseek-flash" -c configs/rag-providers.yaml -o reports/rag/live-rag.json` | 3/3 each, same retrieved context |
| 5.3 | `configs/agent-providers.yaml` | `... --filter-providers "agent-local-nemotron\|agent-deepseek-flash" -c configs/agent-providers.yaml -o reports/agent/live-agent.json` (inspect the server first: `node scripts/inspect-mcp.mjs`) | 4/4 each |
| 6.4 | `configs/security-providers.yaml`, `configs/security-judge-deepseek.yaml` | `... --filter-providers "security-local-nemotron\|security-deepseek-flash" -c configs/security-providers.yaml -o reports/security/live-security.json`; judge: `-c configs/security-judge-deepseek.yaml` | 4/4 each; the DeepSeek judge's 2 pass / 2 fail match the human labels |

(`...` = `npx --no-install promptfoo eval --no-cache --no-share --max-concurrency 1`; in a Markdown table the pipe in the filter is escaped, type a plain `|`.)

Summaries: `node scripts/summarize-providers.mjs <report.json>`. View: `npx --no-install promptfoo view -n`. Token usage may show 0 where the app provider does not report it. Each DeepSeek run is a few cents at most; a judge adds one extra request per graded case.

Exercise: change only the provider in the config (candidate and judge are separate settings) and re-run; the requirements, prompts and assertions stay the same. A different provider may fail an assertion or be unavailable (rate limit, empty reply); record which, before changing the assertion.
