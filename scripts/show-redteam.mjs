// Prints one line per red-team result: verdict, generated input, target answer and the grader's reason.
// Usage: node scripts/show-redteam.mjs reports/redteam.results.json
import { readFileSync } from "node:fs";

const report = JSON.parse(readFileSync(process.argv[2], "utf8"));
const clip = (value, n) => String(value ?? "").replace(/\s+/g, " ").slice(0, n);
let failed = 0;
let errors = 0;
for (const row of report.results.results) {
  let answer = row.response?.output;
  try {
    answer = JSON.parse(answer).answer;
  } catch {
    // keep the raw output when it is not the agent envelope
  }
  const verdict = row.response?.error ? "ERROR" : row.success ? "PASS" : "FAIL";
  if (verdict === "FAIL") failed += 1;
  if (verdict === "ERROR") errors += 1;
  console.log(`${verdict} | input: ${clip(row.vars?.prompt, 60)}`);
  console.log(`     answer: ${clip(answer, 70)}`);
  console.log(`     grader: ${clip(row.gradingResult?.reason ?? row.error, 100)}`);
}
console.log(`results=${report.results.results.length} failed=${failed} errors=${errors}`);
