// Show a saved response from a results file and flag every non-ASCII character by code point.
// Usage: node scripts/show-codepoints.mjs <results.json> <case_id> <provider-label>
import { readFileSync } from "node:fs";

const [file, caseId, label] = process.argv.slice(2);
if (!file || !caseId || !label) {
  console.error("usage: show-codepoints.mjs <results.json> <case_id> <provider-label>");
  process.exit(2);
}
const rows = JSON.parse(readFileSync(file, "utf8")).results.results;
const row = rows.find((r) => r.testCase?.metadata?.case_id === caseId && r.provider?.label === label);
if (!row) {
  console.error(`no result for ${caseId} / ${label}`);
  process.exit(2);
}
const output = String(row.response?.output ?? "");
const usage = row.response?.tokenUsage;
console.log(`provider: ${label}  case: ${caseId}  passed: ${row.success}`);
if (usage) console.log(`tokens: prompt ${usage.prompt}, completion ${usage.completion}`);
console.log(`output (${output.length} chars): ${JSON.stringify(output)}`);
const odd = [...output].map((c, i) => ({ c, i, cp: c.codePointAt(0) })).filter((x) => x.cp > 127);
if (output.trim() === "") console.log("EMPTY OUTPUT: the provider returned no text.");
for (const x of odd) console.log(`non-ASCII at index ${x.i}: U+${x.cp.toString(16).toUpperCase().padStart(4, "0")}`);
if (output.trim() !== "" && odd.length === 0) console.log("only ASCII characters");
console.log(`assertion: ${row.gradingResult?.reason ?? row.error ?? "none"}`);
