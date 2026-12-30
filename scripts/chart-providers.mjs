// Draw a plain-text comparison chart from one or more Promptfoo results files (measured values only).
// Usage: node scripts/chart-providers.mjs <results.json> [more.json ...] [--md out.md]
import { readFileSync, writeFileSync } from "node:fs";
import { summarize } from "./summarize-providers.mjs";

const args = process.argv.slice(2);
const mdIdx = args.indexOf("--md");
const files = mdIdx >= 0 ? args.slice(0, mdIdx) : args;
if (files.length === 0) {
  console.error("usage: chart-providers.mjs <results.json> [...] [--md out.md]");
  process.exit(2);
}
const bar = (value, max, width = 24) => "#".repeat(Math.round((value / Math.max(max, 1)) * width)).padEnd(width, ".");

const lines = [];
for (const file of files) {
  const rows = summarize(JSON.parse(readFileSync(file, "utf8")).results.results);
  const maxLatency = Math.max(...rows.map((r) => r.meanLatencyMs));
  const total = rows[0]?.total ?? 0;
  lines.push(`${file}  (n = ${total} cases per provider: an illustration, not a benchmark)`);
  lines.push("provider                 passed   mean latency");
  for (const r of rows) {
    lines.push(`${r.label.padEnd(24)} ${bar(r.passed, total, 10)} ${r.passed}/${r.total}  ${bar(r.meanLatencyMs, maxLatency)} ${(r.meanLatencyMs / 1000).toFixed(1)} s  cost ${r.cost.toFixed(4)} USD`);
  }
  lines.push("");
}
const text = lines.join("\n");
console.log(text);
if (mdIdx >= 0) writeFileSync(args[mdIdx + 1], "```text\n" + text + "\n```\n");
