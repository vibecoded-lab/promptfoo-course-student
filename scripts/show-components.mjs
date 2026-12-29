// Print one line per assertion for every case: which check passed, with the first part of its reason.
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/show-components.mjs <report.json>");
  process.exit(2);
}
const report = JSON.parse(readFileSync(file, "utf8"));
for (const r of report.results.results) {
  console.log(`${r.testCase?.metadata?.case_id ?? "?"} ${r.testCase?.description ?? ""}`);
  const parts = r.gradingResult?.componentResults ?? [];
  if (parts.length === 0) console.log(`  (no components) ${r.error ?? r.gradingResult?.reason ?? ""}`);
  for (const c of parts) {
    const name = (c.assertion?.metric ?? c.assertion?.type ?? "?").padEnd(13);
    const reason = String(c.reason ?? "").replace(/\s+/g, " ").slice(0, 110);
    console.log(`  ${c.pass ? "PASS" : "FAIL"} ${name} score=${Number(c.score).toFixed(2)} ${reason}`);
  }
}
const s = report.results.stats;
console.log(`passed=${s.successes} failed=${s.failures} errors=${s.errors}`);
