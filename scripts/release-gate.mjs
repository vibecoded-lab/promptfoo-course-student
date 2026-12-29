#!/usr/bin/env node
// Lecture 7.1: fail-closed release decision over a normalized report and the frozen release manifest.
// Usage: node scripts/release-gate.mjs <normalized.json> [--manifest data/release-manifest.json] [--profile live|offline] [--out decision.json]
// Exit 0 = RELEASE_ALLOWED. 1 = RELEASE_BLOCKED. 2 = invalid evidence or usage. Never calls a provider.
// Order: schema, identity completeness, errors, critical failures, noncritical threshold, live evidence.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const key = (c) => [c.case_id, c.prompt_id, c.provider_id, c.repeat].join("|");
const STATUSES = new Set(["pass", "fail", "error"]);

export function evaluateRelease(report, manifest, { profile = "live" } = {}) {
  const reasons = [];

  if (report === null || typeof report !== "object" || report.schema_version !== 1 || !Array.isArray(report.results)) {
    return { decision: "INVALID_EVIDENCE", reasons: ["report is malformed or has an unsupported schema_version"] };
  }
  if (report.results.length === 0) return { decision: "INVALID_EVIDENCE", reasons: ["report contains no results"] };
  const bad = report.results.find((r) => !r || typeof r.case_id !== "string" || !STATUSES.has(r.status));
  if (bad) return { decision: "INVALID_EVIDENCE", reasons: ["a result row has no case_id or an unknown status"] };

  const required = manifest.required_cases;
  const byKey = new Map();
  for (const row of report.results) byKey.set(key(row), [...(byKey.get(key(row)) ?? []), row]);
  const requiredKeys = new Set(required.map(key));

  for (const c of required) {
    const rows = byKey.get(key(c)) ?? [];
    if (rows.length === 0) reasons.push(`missing required case ${key(c)}`);
    else if (rows.length > 1) reasons.push(`duplicate result for ${key(c)}`);
  }
  for (const k of byKey.keys()) if (!requiredKeys.has(k)) reasons.push(`unrecognized or substituted identity ${k}`);
  if (reasons.length) return { decision: "RELEASE_BLOCKED", reasons };

  const rows = required.map((c) => ({ c, r: byKey.get(key(c))[0] }));
  for (const { c, r } of rows) {
    if (r.critical !== c.critical) reasons.push(`criticality mismatch for ${key(c)}: manifest ${c.critical}, report ${r.critical}`);
    if (r.status === "error") reasons.push(`provider or infrastructure error in ${key(c)}`);
  }
  for (const { c, r } of rows) if (c.critical && r.status === "fail") reasons.push(`critical case failed: ${c.case_id}`);

  const noncritical = rows.filter(({ c }) => !c.critical);
  const passed = noncritical.filter(({ r }) => r.status === "pass").length;
  let noncriticalSummary;
  if (noncritical.length === 0) noncriticalSummary = { status: "not_applicable", passed: 0, total: 0 };
  else {
    const rate = passed / noncritical.length;
    noncriticalSummary = { status: rate >= manifest.noncritical_threshold ? "met" : "below_threshold", passed, total: noncritical.length, rate };
    if (rate < manifest.noncritical_threshold) reasons.push(`noncritical pass rate ${passed}/${noncritical.length} is below ${manifest.noncritical_threshold}`);
  }

  if (profile === "live") {
    if (report.profile !== "live-local") reasons.push(`live profile requires a live-local report, got ${report.profile}`);
    for (const name of manifest.live_requires ?? []) if (report.live_evidence?.[name] !== true) reasons.push(`missing live evidence: ${name}`);
  }
  return { decision: reasons.length ? "RELEASE_BLOCKED" : "RELEASE_ALLOWED", reasons, noncritical: noncriticalSummary, profile };
}

function main(argv) {
  const args = argv.slice(2);
  const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
  const manifestPath = flag("--manifest", "data/release-manifest.json");
  const profile = flag("--profile", "live");
  const outPath = flag("--out", null);
  const [input] = args;
  if (!input || !["live", "offline"].includes(profile)) { console.error("usage: release-gate.mjs <normalized.json> [--manifest m.json] [--profile live|offline] [--out decision.json]"); return 2; }
  let result;
  try {
    result = evaluateRelease(JSON.parse(readFileSync(input, "utf8")), JSON.parse(readFileSync(manifestPath, "utf8")), { profile });
  } catch (error) {
    result = { decision: "INVALID_EVIDENCE", reasons: [`cannot read evidence: ${error.message}`] };
  }
  console.log(result.decision === "RELEASE_ALLOWED" ? "RELEASE_ALLOWED" : result.decision === "RELEASE_BLOCKED" ? "RELEASE_BLOCKED" : "RELEASE_BLOCKED (invalid evidence)");
  if (result.noncritical) console.log(`noncritical: ${result.noncritical.status} ${result.noncritical.passed}/${result.noncritical.total}`);
  for (const reason of result.reasons) console.log(`- ${reason}`);
  if (outPath) writeFileSync(outPath, JSON.stringify(result, null, 2) + "\n");
  return result.decision === "RELEASE_ALLOWED" ? 0 : result.decision === "RELEASE_BLOCKED" ? 1 : 2;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv));
