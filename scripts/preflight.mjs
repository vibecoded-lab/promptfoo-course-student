// Lecture 1.2 preflight: checks that this machine can run the course project.
// It never calls a model, never prints secret values and only reads local files and tool versions.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function parseVersion(text) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(text).trim());
  if (!m) throw new Error(`cannot parse version: ${JSON.stringify(text)}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function compare(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return 0;
}

// Supports the forms used by package.json "engines": "^X.Y.Z", ">=X[.Y.Z]" and alternatives joined by "||".
export function satisfies(version, range) {
  const v = parseVersion(version);
  return range.split("||").some((part) => {
    const p = part.trim();
    let m = /^\^(\d+\.\d+\.\d+)$/.exec(p);
    if (m) {
      const low = parseVersion(m[1]);
      return compare(v, low) >= 0 && v[0] === low[0];
    }
    m = /^>=(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(p);
    if (m) return compare(v, [Number(m[1]), Number(m[2] ?? 0), Number(m[3] ?? 0)]) >= 0;
    throw new Error(`unsupported range: ${JSON.stringify(p)}`);
  });
}

function tool(cmd, args) {
  // On Windows npm is a .cmd shim, which Node can only start through cmd.exe.
  const [file, fileArgs] = process.platform === "win32" && cmd === "npm" ? ["cmd.exe", ["/d", "/s", "/c", "npm", ...args]] : [cmd, args];
  try {
    return execFileSync(file, fileArgs, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

export function collect(root = projectRoot, nodeOverride) {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const pinned = pkg.devDependencies?.promptfoo;
  const modulePkg = join(root, "node_modules", "promptfoo", "package.json");
  const gitVersion = tool("git", ["--version"]);
  const inRepo = tool("git", ["-C", root, "rev-parse", "--is-inside-work-tree"]) === "true";
  let envIgnored = null;
  if (inRepo) {
    try {
      execFileSync("git", ["-C", root, "check-ignore", "-q", ".env"], { stdio: "ignore" });
      envIgnored = true;
    } catch {
      envIgnored = false;
    }
  }
  return {
    node: nodeOverride ?? process.versions.node,
    nodeRange: pkg.engines?.node,
    npm: tool("npm", ["--version"]),
    git: gitVersion ? gitVersion.replace(/^git version /, "") : null,
    pinned,
    installed: existsSync(modulePkg) ? JSON.parse(readFileSync(modulePkg, "utf8")).version : null,
    inRepo,
    envIgnored,
    optionalKeys: ["OPENROUTER_API_KEY", "DEEPSEEK_API_KEY"].map((k) => [k, Boolean(process.env[k])]),
  };
}

export function evaluate(info) {
  const out = [];
  const add = (status, label, detail) => out.push({ status, label, detail });
  if (!info.nodeRange) add("FAIL", "node", "package.json has no engines.node range");
  else if (satisfies(info.node, info.nodeRange)) add("PASS", "node", `${info.node} satisfies ${info.nodeRange}`);
  else add("FAIL", "node", `${info.node} does not satisfy ${info.nodeRange}; install Node.js 24 LTS`);
  add(info.npm ? "PASS" : "FAIL", "npm", info.npm ?? "npm not found");
  add(info.git ? "PASS" : "FAIL", "git", info.git ?? "git not found");
  if (!info.pinned) add("FAIL", "promptfoo", "no exact promptfoo version in devDependencies");
  else if (!info.installed) add("FAIL", "promptfoo", `pinned ${info.pinned} but not installed; run npm ci`);
  else if (info.installed !== info.pinned) add("FAIL", "promptfoo", `installed ${info.installed} but pinned ${info.pinned}; run npm ci`);
  else add("PASS", "promptfoo", `${info.installed} installed, matches the pin`);
  if (info.envIgnored === null) add("WARN", ".env", "not a Git repository; run git init so .env can be checked");
  else add(info.envIgnored ? "PASS" : "FAIL", ".env", info.envIgnored ? "ignored by Git" : "NOT ignored by Git; add .env to .gitignore");
  for (const [k, present] of info.optionalKeys) add("INFO", k, present ? "set (optional, value never shown)" : "not set (optional)");
  return out;
}

function selfTest() {
  const cases = [
    ["24.24.0", "^22.22.2 || ^24.15.0 || >=26", true],
    ["24.15.0", "^22.22.2 || ^24.15.0 || >=26", true],
    ["24.14.9", "^22.22.2 || ^24.15.0 || >=26", false],
    ["22.22.2", "^22.22.2 || ^24.15.0 || >=26", true],
    ["20.11.0", "^22.22.2 || ^24.15.0 || >=26", false],
    ["23.9.0", "^22.22.2 || ^24.15.0 || >=26", false],
    ["26.0.0", "^22.22.2 || ^24.15.0 || >=26", true],
  ];
  let bad = 0;
  for (const [v, r, want] of cases) {
    const got = satisfies(v, r);
    if (got !== want) bad++;
    console.log(`${got === want ? "PASS" : "FAIL"} satisfies(${v}, "${r}") -> ${got} (expected ${want})`);
  }
  return bad === 0 ? 0 : 1;
}

function main(argv) {
  if (argv.includes("--self-test")) return selfTest();
  const i = argv.indexOf("--check-node-version");
  const info = collect(projectRoot, i >= 0 ? argv[i + 1] : undefined);
  const results = evaluate(info);
  for (const r of results) console.log(`${r.status.padEnd(4)} ${r.label}: ${r.detail}`);
  const failed = results.filter((r) => r.status === "FAIL").length;
  if (argv.includes("--record") && !failed) {
    const record = { node: info.node, npm: info.npm, git: info.git, promptfoo: info.installed, platform: `${process.platform}-${process.arch}` };
    const lockPath = join(projectRoot, "versions.lock.json");
    // Keep entries other lectures added (for example the Ollama record from Lecture 1.3).
    const previous = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, "utf8")) : {};
    writeFileSync(lockPath, JSON.stringify({ ...previous, ...record }, null, 2) + "\n");
    console.log("Wrote versions.lock.json");
  }
  console.log(failed ? `Preflight FAILED (${failed})` : "Preflight OK");
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
