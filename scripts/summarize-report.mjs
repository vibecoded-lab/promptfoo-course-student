#!/usr/bin/env node
// Print the rows of a Promptfoo JSON report: one line per test, with the stats on top.
// Usage: node scripts/summarize-report.mjs <report.json> [--full]
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function summarize(report, { full = false, width = 110 } = {}) {
  const results = report?.results?.results ?? [];
  const stats = report?.results?.stats ?? {};
  const lines = [`passed=${stats.successes ?? 0} failed=${stats.failures ?? 0} errors=${stats.errors ?? 0}`];
  for (const r of results) {
    const label = Object.values(r.vars ?? {}).join(",") || r.description || "(no vars)";
    const status = r.error ? "ERROR" : r.success ? "PASS" : "FAIL";
    const body = r.error
      ? `provider error: ${r.error}`
      : String(r.response?.output ?? "").replace(/\s*\n+\s*/g, " / ");
    const detail = r.error || r.success ? "" : ` | ${r.gradingResult?.reason ?? ""}`;
    const text = full || body.length <= width ? body : `${body.slice(0, width - 3)}...`;
    lines.push(`${status.padEnd(5)} ${label.padEnd(8)} ${text}${detail}`);
  }
  return lines.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: node scripts/summarize-report.mjs <report.json> [--full]");
    process.exit(2);
  }
  console.log(summarize(JSON.parse(readFileSync(file, "utf8")), { full: process.argv.includes("--full") }));
}
