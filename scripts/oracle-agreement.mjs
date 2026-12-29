#!/usr/bin/env node
// Compare the JavaScript and Python oracles with the reviewed verdicts in datasets/oracle-cases.json.
// Usage: node scripts/oracle-agreement.mjs [path-to-python-assertion]
// Exit 1 when either oracle disagrees with the reviewed verdict or the oracles disagree with each other.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import businessRules from "../assertions/business-rules.mjs";
import { findPython } from "./py.mjs";

export function agreement(cases, jsVerdicts, pyVerdicts) {
  return cases.map((c, i) => {
    const js = jsVerdicts[i];
    const py = pyVerdicts[i];
    return {
      name: c.name,
      reviewed: c.verdict,
      js: js.pass,
      py: py.pass,
      ok: js.pass === c.verdict && py.pass === c.verdict,
      jsReason: js.reason,
      pyReason: py.reason,
    };
  });
}

export function jsVerdicts(cases) {
  return cases.map((c) => {
    const r = businessRules(c.output, { vars: { expected_action: c.expected_action, expected_return_days: c.expected_return_days } });
    return { pass: r.pass, reason: r.reason };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cases = JSON.parse(readFileSync(new URL("../datasets/oracle-cases.json", import.meta.url), "utf8"));
  const py = findPython();
  if (!py) {
    console.error("No working Python 3 found (see scripts/py.mjs).");
    process.exit(127);
  }
  const script = fileURLToPath(new URL("./oracle_cli.py", import.meta.url));
  const r = spawnSync(py.cmd, [...py.pre, script, ...process.argv.slice(2)], { encoding: "utf8" });
  if (r.status !== 0) {
    console.error(r.stderr || "python oracle failed");
    process.exit(1);
  }
  const rows = agreement(cases, jsVerdicts(cases), JSON.parse(r.stdout));
  const t = (v) => (v === true ? "pass" : v === false ? "fail" : "ERROR");
  console.log("case".padEnd(26), "reviewed js   python");
  for (const x of rows) console.log(`${x.ok ? " " : "!"} ${x.name.padEnd(24)} ${t(x.reviewed).padEnd(8)} ${t(x.js).padEnd(5)} ${t(x.py)}`);
  const bad = rows.filter((x) => !x.ok);
  console.log(bad.length ? `DISAGREEMENT: ${bad.length} of ${rows.length} cases` : `AGREEMENT: ${rows.length} of ${rows.length} cases`);
  for (const x of bad) console.log(`  ${x.name}: python says "${x.pyReason}"`);
  process.exit(bad.length ? 1 : 0);
}
