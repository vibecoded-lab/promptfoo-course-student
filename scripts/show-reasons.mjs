#!/usr/bin/env node
// One line per row: status, test description and the assertion reason. Usage: node scripts/show-reasons.mjs <report.json>
import { readFileSync } from "node:fs";

const report = JSON.parse(readFileSync(process.argv[2] ?? "", "utf8"));
const s = report.results.stats;
console.log(`passed=${s.successes} failed=${s.failures} errors=${s.errors}`);
for (const r of report.results.results) {
  const desc = (r.testCase?.description ?? "").slice(0, 52).padEnd(52);
  const reason = r.gradingResult?.reason ?? r.error ?? "";
  console.log(`${r.success ? "PASS" : "FAIL"} ${desc} ${String(reason).split("\n")[0].slice(0, 90)}`);
}
