// Validates the Lecture 1.2 exercise: a clean copy of the project, installed from the lockfile.
// Usage: node exercises/1.2/check-clean-copy.mjs <path-to-your-copy>
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export function checkCopy(dir) {
  const results = [];
  const add = (ok, label, detail) => results.push({ ok, label, detail });
  const read = (p) => JSON.parse(readFileSync(join(dir, p), "utf8"));
  const has = (p) => existsSync(join(dir, p));

  add(has("package.json"), "package.json present", dir);
  if (!has("package.json")) return results;
  const pkg = read("package.json");
  const pin = pkg.devDependencies?.promptfoo;
  add(/^\d+\.\d+\.\d+$/.test(pin ?? ""), "promptfoo is pinned to an exact version", String(pin));
  add(has("package-lock.json"), "package-lock.json present (commit it, it is what makes the install repeatable)", "");
  add(has(".gitignore") && /^\.env$/m.test(readFileSync(join(dir, ".gitignore"), "utf8")), ".gitignore lists .env", "");
  add(!has(".env"), "no .env file was copied", "private files stay out of the copy");
  const installed = has("node_modules/promptfoo/package.json") ? read("node_modules/promptfoo/package.json").version : null;
  add(installed !== null && installed === pin, "npm ci installed the pinned Promptfoo", `installed ${installed}, pinned ${pin}`);
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const dir = process.argv[2];
  if (!dir) {
    console.error("usage: node exercises/1.2/check-clean-copy.mjs <path-to-your-copy>");
    process.exit(2);
  }
  const results = checkCopy(resolve(dir));
  for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"} ${r.label}${r.detail ? ` (${r.detail})` : ""}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(failed ? `Exercise not complete: ${failed} check(s) failing` : "Exercise complete");
  process.exitCode = failed ? 1 : 0;
}
