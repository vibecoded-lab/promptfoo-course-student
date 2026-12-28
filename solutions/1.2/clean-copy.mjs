// Reference solution for exercise 1.2. Usage: node solutions/1.2/clean-copy.mjs [target-folder]
// Copies only the files a project needs, installs from the lockfile and runs the checks.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const target = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), "techmart-clean-copy-"));
if (existsSync(target) && existsSync(join(target, "package.json"))) throw new Error(`refusing to overwrite an existing project: ${target}`);
mkdirSync(target, { recursive: true });

for (const item of ["package.json", "package-lock.json", ".gitignore", ".env.example", "scripts"]) cpSync(join(root, item), join(target, item), { recursive: true });

// npm is a .cmd shim on Windows, so it is started through cmd.exe there.
const run = (file, args, cwd) => {
  const [f, a] = process.platform === "win32" && file === "npm" ? ["cmd.exe", ["/d", "/s", "/c", "npm", ...args]] : [file, args];
  execFileSync(f, a, { cwd, stdio: "inherit" });
};

console.log(`Clean copy: ${target}`);
run("npm", ["ci", "--no-audit", "--no-fund"], target);
run("npm", ["run", "preflight"], target);
run(process.execPath, [join(root, "exercises", "1.2", "check-clean-copy.mjs"), target], root);
