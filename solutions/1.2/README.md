# Solution 1.2

Run `node solutions/1.2/clean-copy.mjs` to perform steps 1-3 and the validation automatically in a temporary folder. Do the steps by hand first.

## Model answers

**Why is `npm ci` more repeatable than `npm install`?**
`npm ci` installs exactly what `package-lock.json` records and fails if the lockfile and `package.json` disagree. `npm install` may resolve newer versions of dependencies that are not pinned, and can rewrite the lockfile.

**Why commit `package-lock.json` but not `node_modules/`?**
The lockfile is small and records the exact versions, so anyone can rebuild the same tree. `node_modules/` is large, platform-specific and fully reproducible from the lockfile, so it only adds noise to Git.
