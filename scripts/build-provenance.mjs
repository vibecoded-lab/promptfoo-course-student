#!/usr/bin/env node
// Lecture 7.4: build the provenance record published beside the CI reports.
// Usage: node scripts/build-provenance.mjs <normalized.json> <provenance.json> [--source sha] [--model m] [--ollama v] [--ref r]
//        [--ci-run-id id] [--ci-attempt n] [--cache mode] [--concurrency n] [--temperature t] [--require-identity]
// Anything that was not measured or supplied is the string "unknown", never 0 or an empty value.
// Exit 0 = written; 1 = written but --require-identity was set and the source revision or model is unknown; 2 = unreadable input.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const unknown = (value) => (value === undefined || value === null || value === "" ? "unknown" : value);

export function buildProvenance(report, ctx = {}) {
  if (!report || !Array.isArray(report.results) || report.results.length === 0) throw new Error("normalized report has no results");
  const counts = { pass: 0, fail: 0, error: 0 };
  for (const row of report.results) counts[row.status] = (counts[row.status] ?? 0) + 1;
  const distinct = (key) => [...new Set(report.results.map((r) => r[key]))].sort();
  const source = unknown(ctx.source ?? (report.versions?.source === "unknown" ? undefined : report.versions?.source));
  const provenance = {
    schema_version: 1,
    candidate: {
      source_revision: source,
      dataset_version: unknown(report.versions?.dataset),
      prompt_ids: distinct("prompt_id"),
      provider_ids: distinct("provider_id"),
      model: unknown(ctx.model),
      model_serving_identity: unknown(ctx.servingModel),
      generation: { temperature: unknown(ctx.temperature) },
      judge: unknown(ctx.judge ?? "none"),
      cache: unknown(ctx.cache),
      concurrency: unknown(ctx.concurrency),
      promptfoo: unknown(report.versions?.promptfoo),
      ollama: unknown(ctx.ollama),
    },
    run: {
      evaluation_id: unknown(report.run_id),
      ci_run_id: unknown(ctx.ciRunId),
      ci_attempt: unknown(ctx.ciAttempt),
      ref: unknown(ctx.ref),
      profile: unknown(report.profile),
    },
    measurements: { latency_ms: "unknown", tokens: "unknown", cost_usd: "unknown" },
    rows: { total: report.results.length, ...counts },
  };
  const required = { "candidate.source_revision": provenance.candidate.source_revision, "candidate.model": provenance.candidate.model };
  provenance.missing_identity = Object.keys(required).filter((k) => required[k] === "unknown");
  return provenance;
}

function main(argv) {
  const args = argv.slice(2);
  const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const requireIdentity = args.includes("--require-identity");
  if (requireIdentity) args.splice(args.indexOf("--require-identity"), 1);
  const ctx = {
    source: flag("--source"), model: flag("--model"), ollama: flag("--ollama"), ref: flag("--ref"),
    ciRunId: flag("--ci-run-id"), ciAttempt: flag("--ci-attempt"), cache: flag("--cache"),
    concurrency: flag("--concurrency"), temperature: flag("--temperature"),
  };
  const [input, output] = args;
  if (!input || !output) { console.error("usage: build-provenance.mjs <normalized.json> <provenance.json> [flags]"); return 2; }
  try {
    const provenance = buildProvenance(JSON.parse(readFileSync(input, "utf8")), ctx);
    writeFileSync(output, JSON.stringify(provenance, null, 2) + "\n");
    if (provenance.missing_identity.length) console.log(`PROVENANCE_INCOMPLETE: unknown ${provenance.missing_identity.join(", ")}`);
    else console.log(`provenance written: source ${provenance.candidate.source_revision}, model ${provenance.candidate.model}`);
    return requireIdentity && provenance.missing_identity.length ? 1 : 0;
  } catch (error) {
    console.error(`PROVENANCE_FAILED: ${error.message}`);
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv));
