#!/usr/bin/env node
// Lecture 7.1: convert a raw Promptfoo export (locked version) into the course-owned normalized report.
// Usage: node scripts/normalize-results.mjs <raw.json> <normalized.json> [--profile live-local|offline] [--dataset-version v]
// Exit 0 = written; 2 = unsupported or malformed input (nothing is written). The script never calls a provider and never invents a pass.
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";

const PROVIDER_ERROR = 2; // Promptfoo failureReason: 0 none, 1 assertion failure, 2 error

export class NormalizeError extends Error {}

const promptLabel = (raw, r) => String(raw.results?.prompts?.[r.promptIdx]?.label ?? `prompt-${r.promptIdx}`).split(":")[0];
const caseId = (r) => r.testCase?.metadata?.case_id ?? null;

function parseEnvelope(output) {
  try {
    const value = typeof output === "string" ? JSON.parse(output) : output;
    return value && typeof value === "object" ? value : null;
  } catch {
    return null;
  }
}

export function normalize(raw, { profile = "live-local", datasetVersion = "unversioned", evidencePath = null, source = "unknown" } = {}) {
  if (raw === null || typeof raw !== "object" || !Array.isArray(raw.results?.results)) throw new NormalizeError("unsupported export: expected results.results to be an array");
  if (raw.results.results.length === 0) throw new NormalizeError("empty export: no result rows");
  const seen = new Map();
  const results = raw.results.results.map((r, index) => {
    const id = caseId(r);
    if (!id) throw new NormalizeError(`row ${index} has no metadata.case_id`);
    const providerId = r.provider?.label ?? r.provider?.id;
    const promptId = promptLabel(raw, r);
    const identity = `${id}|${promptId}|${providerId}`;
    const repeat = (seen.get(identity) ?? 0) + 1;
    seen.set(identity, repeat);
    const errored = Boolean(r.error) && r.failureReason !== 1;
    const message = errored ? String(r.error).slice(0, 200) : null;
    return {
      case_id: id, prompt_id: promptId, provider_id: providerId, repeat,
      critical: r.testCase?.metadata?.critical === true,
      status: errored ? "error" : r.success === true ? "pass" : "fail",
      assertions_passed: !errored && r.success === true,
      error: message,
      evidence_path: evidencePath,
      envelope: parseEnvelope(r.response?.output),
    };
  });
  // Live evidence is derived from what the rows actually contain, never from the profile name.
  const withEnvelope = results.filter((r) => r.envelope);
  const live_evidence = {
    target: results.every((r) => r.status !== "error") && withEnvelope.length > 0,
    planner: withEnvelope.some((r) => r.envelope.plan !== undefined && r.envelope.plan !== null),
    mcp_transport: withEnvelope.some((r) => Array.isArray(r.envelope.toolCalls) && r.envelope.toolCalls.some((c) => c.status === "ok")),
    judge: false,
  };
  return {
    schema_version: 1,
    profile,
    run_id: raw.evalId ?? "unknown",
    versions: { promptfoo: raw.metadata?.promptfooVersion ?? "unknown", dataset: datasetVersion, source },
    results: results.map(({ envelope, ...row }) => row),
    live_evidence,
  };
}

function main(argv) {
  const args = argv.slice(2);
  const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
  const profile = flag("--profile", "live-local");
  const datasetVersion = flag("--dataset-version", "release-v1");
  const source = flag("--source", "unknown");
  const [input, output] = args;
  if (!input || !output) { console.error("usage: normalize-results.mjs <raw.json> <normalized.json> [--profile p] [--dataset-version v]"); return 2; }
  try {
    const raw = JSON.parse(readFileSync(input, "utf8"));
    const report = normalize(raw, { profile, datasetVersion, source, evidencePath: basename(input) });
    writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
    const counts = report.results.reduce((c, r) => ({ ...c, [r.status]: (c[r.status] ?? 0) + 1 }), {});
    console.log(`normalized ${report.results.length} rows from ${input}: ${JSON.stringify(counts)}`);
    return 0;
  } catch (error) {
    console.error(`NORMALIZE_FAILED: ${error.message}`);
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv));
