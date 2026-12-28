# Exercise 1.2: prove your project installs on a clean copy

**Starting checkpoint:** `lecture-1.2-end`. Open `solutions/1.2/` only after you have tried this.

This is not an intentional-failure exercise. Every step should succeed. If a check fails, the message says what is missing.

## Task

1. Copy the project files to a new empty folder **outside** the repository. Copy only: `package.json`, `package-lock.json`, `.gitignore`, `.env.example` and the `scripts/` folder. Do **not** copy `node_modules/` or any `.env` file.
2. In the new folder run `npm ci`. Do not run `npm install`.
3. Run `npm run preflight`. Note the Promptfoo version it reports.
4. In your own words (two sentences each), answer:
   - Why does `npm ci` give a more repeatable result than `npm install`?
   - Why is `package-lock.json` committed but `node_modules/` is not?

## Validate

From the repository root:

```bash
node exercises/1.2/check-clean-copy.mjs <path-to-your-copy>
```

## Acceptance criteria

- Exit code `0` and the final line `Exercise complete`.
- The preflight in your copy ends with `Preflight OK`.
- Your written answers mention the lockfile and exact versions.

## Common errors

| Message | Meaning |
|---|---|
| `FAIL no .env file was copied` | Remove the `.env` from your copy; private files never travel with a project. |
| `FAIL npm ci installed the pinned Promptfoo` | `npm ci` did not run or failed; run it in the copy and read the first error. |
| `npm ci` says the lockfile and `package.json` are out of sync | You edited `package.json` by hand. Restore it and the lockfile from Git. |
| Preflight says Node does not satisfy the range | Install Node.js 24 LTS (see the lecture page). |

## Solution

Checkpoint `lecture-1.2-solution` (`git checkout lecture-1.2-solution`, folder `solutions/1.2/`).
