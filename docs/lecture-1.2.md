# Lecture 1.2: A reproducible Promptfoo project

**Format:** hands-on setup. The video builds this project in an empty folder with a real terminal. No model is called and no API key is needed.

## Learning objective

Create a project whose Node.js and Promptfoo versions are pinned and checkable, so that a colleague (or you in six months) gets the same result from a clean clone.

## Required starting checkpoint

`lecture-1.2-start`: the repository root has only `README.md`, `LICENSE`, `docs/` and `demos/lecture-1.1/` (the finished Lecture 1.1 demonstration, not your project).

```bash
git checkout lecture-1.2-start
```

## Tool relationships

```text
your project (package.json + package-lock.json, committed to Git)
   └─ project-local Promptfoo 0.128.0 (node_modules, never committed)
        └─ Node.js runtime (24 LTS; Promptfoo supports ^22.22.2 || ^24.15.0 || >=26)
private inputs (.env, optional keys): ignored by Git, listed by name in .env.example
```

Versions used in the video: Node.js 24.24.0, npm 11.21.3, Promptfoo 0.128.0, Git 2.56.1. They were already installed on the instructor's machine, so the video shows checking them rather than installing them. Other versions inside the supported ranges also work; the pins make *your* result repeatable.

## Files introduced

| File | Role |
|---|---|
| `package.json` | Project metadata, the supported Node range (`engines`) and the exact Promptfoo version |
| `package-lock.json` | Exact versions of all 574 packages; created by `npm install`, replayed by `npm ci` |
| `.gitignore` | Keeps `node_modules/`, `.env` and generated reports out of Git |
| `.env.example` | Names of optional variables with empty values. Never put a real key here |
| `scripts/preflight.mjs` | Supplied helper: checks versions, the Promptfoo pin and that `.env` is ignored |
| `tests/preflight.test.mjs` | Unit tests for the helper's version logic |
| `versions.lock.json` | Record of the versions that actually ran (written by `--record`) |
| `exercises/1.2/` | Your exercise (end checkpoint) |

## Commands

Run from the repository root.

```bash
node --version && npm --version && git --version
npm init -y
npm pkg set name=techmart-support-qa type=module license=MIT
npm pkg set private=true --json
npm pkg set "engines.node=^22.22.2 || ^24.15.0 || >=26"
npm install --save-dev --save-exact promptfoo@0.128.0
npx --no-install promptfoo --version        # 0.128.0
git check-ignore .env                       # prints .env once .gitignore exists
npm run preflight -- --self-test            # the helper's own fixtures
npm run preflight -- --check-node-version 20.11.0   # INTENTIONAL failure, exit 1
npm run preflight                           # exit 0
npm run preflight -- --record               # writes versions.lock.json
npm test
```

## Expected behaviour

- `npx --no-install promptfoo --version` prints `0.128.0`.
- `npm run preflight` prints `PASS` for node, npm, git, promptfoo and `.env`, then `Preflight OK`.
- The optional-key lines say only `set` or `not set`; values are never printed.
- `npm test` runs 5 tests, all passing.

### Intentional failure (not an error)

`--check-node-version 20.11.0` pretends the machine runs Node 20.11.0. The preflight reports `FAIL node: 20.11.0 does not satisfy ...` and exits with code `1`. This shows what a real unsupported runtime looks like, without uninstalling anything.

## Exercise

`exercises/1.2/README.md`. Validate with `npm run check:exercise-1.2 -- <path-to-your-copy>`.

## Acceptance criteria

- `npm run preflight` exits 0 on your machine.
- A clean copy installed with `npm ci` passes `check-clean-copy.mjs`.
- `git status` never lists `.env` or `node_modules/`.

## Solution checkpoint

`lecture-1.2-solution` (folder `solutions/1.2/`).

## Common errors

| Symptom | Cause and fix |
|---|---|
| `npm.ps1 cannot be loaded because running scripts is disabled` (Windows PowerShell) | Run `npm.cmd` instead, or use Command Prompt. Do not weaken the execution policy for this course. |
| `Unsupported engine` / preflight `FAIL node` | Install Node.js 24 LTS from nodejs.org, then open a new terminal. |
| `promptfoo` not found | Use `npx --no-install promptfoo`; run `npm ci` first if `node_modules/` is missing. |
| `npm warn install-scripts ... esbuild` | npm 11 notes a dependency that has an install script. It is informational; Promptfoo runs correctly. |
| `EACCES` / permission errors on install | Never use `sudo npm install`. Fix folder ownership or use a Node version manager. |
| Corporate proxy or no network during `npm install` | Set npm's proxy settings; `npm ci` needs the registry too unless your cache is warm. |
| `FAIL .env: NOT ignored by Git` | Add `.env` to `.gitignore` before creating a `.env` file. |

## Why your lock file may differ from the video

A new `npm install` resolves transitive dependencies from the registry as it is on that day. The lock file recorded on camera and the one in `lecture-1.2-end` match except for one transitive patch version (`read-excel-file`, 9.3.33 on camera, 9.3.32 in the checkpoint). Both install Promptfoo 0.128.0. This is the reason the lock file is committed: `npm ci` replays your lock file exactly.

## Official documentation

- Promptfoo getting started: https://www.promptfoo.dev/docs/getting-started/
- Promptfoo installation: https://www.promptfoo.dev/docs/installation/
- Node.js: https://nodejs.org/
- npm `ci`: https://docs.npmjs.com/cli/commands/npm-ci
- npm `package.json` (`engines`): https://docs.npmjs.com/cli/configuring-npm/package-json
- Git `check-ignore`: https://git-scm.com/docs/git-check-ignore
