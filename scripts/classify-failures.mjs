#!/usr/bin/env node
// Lecture 7.4: assign each non-passing row of a normalized report to a failure layer.
// Usage: node scripts/classify-failures.mjs <normalized.json>
// This is a diagnostic aid, not a gate: it exits 0 whenever the report is readable (2 otherwise). The release gate decides.
// A provider error is never reported as a model quality failure, and a judge error is never reported as a target failure.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const RULES = [
  { layer: "judge_error", pattern: /judge|grader|rubric/i, next: "Inspect the grader output and provider; rerun the grading only. The target answer is not proven wrong." },
  { layer: "infrastructure", pattern: /MODEL_TIMEOUT|MODEL_UNAVAILABLE|MODEL_HTTP_ERROR|SERVICE_UNAVAILABLE|timed? ?out|timeout|ETIMEDOUT|ECONN|ENOTFOUND|not reachable|HTTP 5\d\d/i, next: "Check service readiness, model installation, timeout and runner resources before touching prompts." },
  { layer: "response_contract", pattern: /INVALID_MODEL_OUTPUT|CONTRACT|INVALID_PLAN|not raw JSON|schema|parse|JSON/i, next: "Inspect the raw response and the contract validator; fix the output format or the validator." },
];

export function classifyRow(row) {
  if (row.status === "pass") return { layer: "none", next: "No action." };
  if (row.status === "fail") return { layer: "assertion_failure", next: "Open the failing assertion and the response; decide whether the application or the assertion is wrong." };
  const message = String(row.error ?? "");
  for (const rule of RULES) if (rule.pattern.test(message)) return { layer: rule.layer, next: rule.next };
  return { layer: "unclassified_error", next: "Read the safe error message and the run log; do not assume a model quality failure." };
}

export function classifyReport(report) {
  if (!report || !Array.isArray(report.results)) throw new Error("normalized report has no results");
  return report.results.filter((r) => r.status !== "pass").map((r) => ({ case_id: r.case_id, critical: r.critical === true, status: r.status, error: r.error ?? null, ...classifyRow(r) }));
}

function main(argv) {
  const [input] = argv.slice(2);
  if (!input) { console.error("usage: classify-failures.mjs <normalized.json>"); return 2; }
  try {
    const rows = classifyReport(JSON.parse(readFileSync(input, "utf8")));
    if (rows.length === 0) { console.log("no failing or error rows"); return 0; }
    console.log("case\tcritical\tstatus\tlayer\tnext action");
    for (const r of rows) console.log(`${r.case_id}\t${r.critical}\t${r.status}\t${r.layer}\t${r.next}`);
    return 0;
  } catch (error) {
    console.error(`CLASSIFY_FAILED: ${error.message}`);
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv));
