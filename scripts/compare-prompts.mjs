#!/usr/bin/env node
// Compare prompt versions in one Promptfoo JSON report: one row per case ID, one column per prompt label.
// Usage: node scripts/compare-prompts.mjs <report.json>
// Exit 0 always for a readable report; use --fail-on-regression to exit 1 when the second prompt fails a case the first passed.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const caseId = (r) => r.testCase?.metadata?.case_id ?? String(r.description ?? "").split(" ")[0] ?? "?";
const state = (r) => {
  if (r.error && r.failureReason !== 1) return "ERROR";
  return r.success ? "PASS" : "FAIL";
};

export function compare(report) {
  const results = report?.results?.results ?? [];
  const configured = (report?.config?.prompts ?? []).map((p) => p?.label);
  const prompts = [];
  const cases = new Map();
  for (const r of results) {
    const label = r.prompt?.label && !configured.length ? r.prompt.label : (configured[r.promptIdx] ?? r.prompt?.label ?? `prompt-${r.promptIdx}`);
    if (!prompts.includes(label)) prompts.push(label);
    const id = caseId(r);
    if (!cases.has(id)) cases.set(id, {});
    cases.get(id)[label] = state(r);
  }
  const rows = [...cases.entries()].map(([id, by]) => ({ id, by }));
  const [base, cand] = prompts;
  const regressions = rows.filter((x) => x.by[base] === "PASS" && x.by[cand] !== "PASS").map((x) => x.id);
  const improvements = rows.filter((x) => x.by[base] !== "PASS" && x.by[cand] === "PASS").map((x) => x.id);
  const unchanged = rows.filter((x) => x.by[base] === x.by[cand]).map((x) => x.id);
  return { prompts, rows, regressions, improvements, unchanged };
}

export function format({ prompts, rows, regressions, improvements, unchanged }) {
  const lines = [["case".padEnd(8), ...prompts.map((p) => p.padEnd(12))].join(" ")];
  for (const { id, by } of rows) lines.push([id.padEnd(8), ...prompts.map((p) => (by[p] ?? "-").padEnd(12))].join(" "));
  lines.push(`improvements: ${improvements.join(",") || "none"}`);
  lines.push(`regressions:  ${regressions.join(",") || "none"}`);
  lines.push(`unchanged:    ${unchanged.length} of ${rows.length}`);
  return lines.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: node scripts/compare-prompts.mjs <report.json> [--fail-on-regression]");
    process.exit(2);
  }
  const result = compare(JSON.parse(readFileSync(file, "utf8")));
  console.log(format(result));
  if (process.argv.includes("--fail-on-regression") && result.regressions.length) process.exit(1);
}
