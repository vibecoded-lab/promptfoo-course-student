#!/usr/bin/env node
// Find a working Python 3 on this machine and run it. Usage:
//   node scripts/py.mjs <python args...>          run the interpreter
//   node scripts/py.mjs --env <command...>        run a command with PROMPTFOO_PYTHON set (for Promptfoo python assertions)
// Selection order: PYTHON env var, python, python3, py -3. A candidate must print "Python 3.x" for --version
// (on Windows, python3 can be a Store stub that exits with an error; it is skipped).
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export function findPython(env = process.env) {
  const candidates = [];
  if (env.PYTHON) candidates.push([env.PYTHON]);
  candidates.push(["python"], ["python3"], ["py", "-3"]);
  for (const [cmd, ...pre] of candidates) {
    const r = spawnSync(cmd, [...pre, "--version"], { encoding: "utf8", shell: false });
    if (r.status === 0 && /^Python 3\./.test(`${r.stdout}${r.stderr}`.trim())) return { cmd, pre };
  }
  return null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const py = findPython();
  if (!py) {
    console.error("No working Python 3 found. Install Python 3 or set PYTHON to its path.");
    process.exit(127);
  }
  const args = process.argv.slice(2);
  let r;
  if (args[0] === "--env") {
    const [cmd, ...rest] = args.slice(1);
    // Promptfoo takes one executable path, so a launcher like "py -3" is resolved to the real interpreter.
    const exe = spawnSync(py.cmd, [...py.pre, "-c", "import sys;print(sys.executable)"], { encoding: "utf8" }).stdout.trim();
    r = spawnSync(cmd, rest, { stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, PROMPTFOO_PYTHON: exe } });
  } else {
    r = spawnSync(py.cmd, [...py.pre, ...args], { stdio: "inherit" });
  }
  process.exit(r.status ?? 1);
}
