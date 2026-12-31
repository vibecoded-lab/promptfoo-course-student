# Getting started: follow the course with this repository

This repository is the single source for every practical resource in the course: lecture pages, configurations, datasets, assertions, application code, exercises, solutions, module labs, quizzes, provider guides and the capstone. You clone it **once**. You never need to download a ZIP per lecture or module (the course may also offer ZIPs as optional offline backups; they are generated from this repository).

All commands are **Bash** (Git Bash on Windows, in the VS Code terminal). Lectures 1.1 and 1.2 were recorded in PowerShell; the equivalent Bash commands below are what you should use.

## The workflow in one page

| Step | What you do |
|---|---|
| 1 | Clone the repository once |
| 2 | Install the locked dependencies with `npm ci` |
| 3 | Open the folder in VS Code |
| 4 | Pick the lecture's start checkpoint (a Git tag) on your own branch |
| 5 | Watch the lecture |
| 6 | Reproduce the changes you saw |
| 7 | Run the same Promptfoo commands |
| 8 | Read the result and the report |
| 9 | Do the exercise |
| 10 | Compare with the instructor solution |
| 11 | Do the module lab |
| 12 | Take the module quiz |
| 13 | Continue to the next module |

## 1. Clone once and install

```bash
git clone https://github.com/vibecoded-lab/promptfoo-course-student.git
cd promptfoo-course-student
node --version      # 24 LTS recommended (22.22.2+ also works)
npm ci              # installs exactly the locked versions
npm run preflight   # environment check
npx --no-install promptfoo --version   # 0.128.0
code .              # open in VS Code (or use File > Open Folder)
```

Use `npm ci`, not `npm install`. Models: Module 1 sets up [Ollama](https://ollama.com/) with `nemotron-3-nano:4b` (see [SETUP.md](SETUP.md)). No paid account is ever required for the core course.

## 2. The guide worktree: docs, exercises, labs and quizzes

A lecture's **code checkpoint** (its start/end tag) contains the project as the video shows it. The lecture page, the exercise, the lab and the quiz are teaching material that lives on `main`; they are not inside the earlier code checkpoints. Keep a second folder with `main` checked out so you can read them while you work on a checkpoint:

```bash
git worktree add --detach ../promptfoo-course-guide main
```

`--detach` is needed because `main` is already checked out in your clone. To refresh the guide later: `git fetch origin && git -C ../promptfoo-course-guide checkout --detach origin/main`.

Open `../promptfoo-course-guide/docs/LECTURE_GUIDE.md` (or read the same files on GitHub). Never edit files in the guide folder; it is for reading. Your own work happens in the main clone, on your own branches.

> **Spoilers.** `solutions/<lecture>/` exists on `main` and in the guide worktree. Try the exercise before you open it. The code checkpoints `lecture-<id>-start` and `lecture-<id>-end` never contain a solution.

## 3. Start a lecture

Replace `1.3` with the lecture number:

```bash
git status                                   # must be clean before you switch (see section 5)
git switch -c my-lecture-1.3 lecture-1.3-start
npm ci                                       # the lockfile can differ between checkpoints
```

Now watch the lecture and reproduce what the instructor does. The lecture page (in the guide folder) lists the files, the exact commands and what to expect. [LECTURE_GUIDE.md](LECTURE_GUIDE.md) lists the checkpoints and commands for all 35 lectures.

Run the lecture's evaluation commands exactly as on the page, for example (Lecture 1.5):

```bash
t=$(date -u +%Y%m%dT%H%M%S)
npx --no-install promptfoo eval -c configs/intro.yaml --no-share --no-cache --max-concurrency 1 -o "reports/lecture-1.5-$t.json"
echo "exit code: $?"
```

`reports/` is ignored by Git on purpose. An exit code `100` means the run finished and a test failed; some lectures fail on purpose, and the page says so.

Lecture-specific starting points:

- **Lecture 1.1** uses the root layout of its own tags; the demonstration is also on `main` in `demos/lecture-1.1/`. It is a preview, not the base of your project.
- **Lecture 1.2** starts from an empty project: you create `package.json` yourself.
- **Lectures 2.4, 3.5, 4.3, 5.3 and 6.4** have an optional provider add-on. The add-on needs code that did not exist at that lecture's own end tag, so it has its own checkpoint (`lecture-2.4-providers`, `final-provider-switch`, `final-security-judge-v2`; see [PROVIDER_ADDONS.md](PROVIDER_ADDONS.md)). The original tags are unchanged.

## 4. Exercise, solution and comparison

Each practical lecture has an exercise at `exercises/<id>/README.md` (read it in the guide folder). Do it on your branch, run its validation command, and commit your work:

```bash
git add -A
git commit -m "Lecture 1.3 exercise"
```

Then compare with the instructor, without touching your files:

```bash
# the instructor's explanation and any solution files
git show lecture-1.3-solution:solutions/1.3/README.md
git show lecture-1.3-solution --stat            # what the solution tag adds
# the instructor's finished project for this lecture, compared with yours (read-only)
git diff my-lecture-1.3 lecture-1.3-end -- configs src scripts tests
# what the lecture itself changed (start to end)
git diff lecture-1.3-start lecture-1.3-end --stat
```

`git show` and `git diff` only read. Nothing in this section changes your branch. (Lecture 1.1 is the one exception to the `git show` line above: its solution notes are `solutions/1.1/README.md` on `main`; the original 1.1 solution tag holds only `solutions/1.1/exercise.yaml`.)

## 5. Keep your own work

Never reset or discard your changes to move between lectures. Instead:

```bash
git add -A && git commit -m "wip lecture 1.3"     # save everything on your branch
git switch -c my-lecture-1.4 lecture-1.4-start    # a new branch from the next checkpoint
```

If you want to carry your own configuration forward, copy a specific file from your earlier branch:

```bash
git checkout my-lecture-1.3 -- configs/my-notes.yaml
```

If you would rather not commit yet, `git stash push -u -m "wip"` saves your changes and `git stash pop` brings them back. To keep two lectures open side by side, use another worktree: `git worktree add ../my-lecture-2.1 -b my-lecture-2.1 lecture-2.1-start`.

Tags are never moved. If a published checkpoint needs a correction, a new tag (for example `lecture-2.4-providers` or an `-r1` tag) is added and the lecture page explains the difference.

## 6. Module lab, quiz, next module

At the end of each module:

1. **Lab**: `docs/module-N/lab.md` names its checkpoint (`lecture-N.5-end`), time, prerequisites and acceptance criteria. Create your branch from that tag: `git switch -c my-module-N lecture-N.5-end`. Solution notes: `docs/module-N/lab-solution.md` (try the lab first).
2. **Quiz**: `docs/module-N/quiz.md` holds ten questions without answers. Check yourself with `docs/module-N/quiz-answers.md`.
3. Continue: `git switch -c my-lecture-<next> lecture-<next>-start`.

The capstone ([capstone.md](capstone.md)) follows Module 7.

## 7. Which provider do I need?

| Route | Cost | Used for |
|---|---|---|
| Offline fixtures and deterministic checks | none | Most of Modules 1, 3, 4 (retrieval) and 5 (MCP server) |
| **Local Ollama `nemotron-3-nano:4b`** | none | Every live model run; the complete learning path |
| Free OpenRouter model | none (rate-limited, needs your own key) | Optional cloud route; see [OPTIONAL_PROVIDERS.md](OPTIONAL_PROVIDERS.md) |
| DeepSeek `deepseek-flash` | low cost (paid) | Optional add-ons only; see [PROVIDER_ADDONS.md](PROVIDER_ADDONS.md) |

Keys are environment variables you set privately (`OPENROUTER_API_KEY`, `DEEPSEEK_API_KEY`). Never put a key in a file, a command line, a report or a commit. If your model is unavailable, keep going with the offline parts and return to the live parts later; every lecture page and lab says which steps need a model. See [PROVIDERS.md](PROVIDERS.md) to switch a compatible configuration between providers, and [TROUBLESHOOTING.md](TROUBLESHOOTING.md) when something fails: read the first error, not the last.
