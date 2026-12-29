#!/usr/bin/env node
// Lecture 2.4: describe an experiment from its own Promptfoo report, so the record cannot disagree with the run.
// Usage: node scripts/run-metadata.mjs <report.json> [--dataset datasets/dev.yaml] [--out reports/2.4-run-metadata.json]
// Reads the report and (optionally) hashes the dataset file. It never calls a provider and reads no credentials.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const sha = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 16);

export function buildMetadata(report, { datasetBytes } = {}) {
  const results = report?.results?.results ?? [];
  const cfg = report?.config ?? {};
  const rt = report?.runtimeOptions ?? {};
  const providers = (cfg.providers ?? []).map((p) => ({ id: p.id, label: p.label ?? p.id, config: p.config ?? {} }));
  const promptText = Object.fromEntries((report?.results?.prompts ?? []).map((p) => [String(p.label).split(":")[0], p.raw]));
  const prompts = (cfg.prompts ?? []).map((p) => ({ label: p.label ?? p.id, file: p.id, text_sha256_12: promptText[p.label] ? sha(promptText[p.label]).slice(0, 12) : null }));
  // testIdx also counts repeats, so count distinct case ids instead.
  const tests = new Set(results.map((r) => r.testCase?.metadata?.case_id ?? r.description)).size;
  const repeat = rt.repeat ?? 1;
  const planned = prompts.length * providers.length * tests * repeat;
  const cached = results.filter((r) => r.response?.cached).length;
  const errors = results.filter((r) => r.error && r.failureReason !== 1).length;
  return {
    promptfoo: report?.metadata?.promptfooVersion ?? null,
    node: report?.metadata?.nodeVersion ?? null,
    created_at: report?.metadata?.evaluationCreatedAt ?? null,
    cache_mode: rt.cache === false ? "no-cache (fresh generations)" : "cache enabled (replay possible)",
    cache_enabled: rt.cache !== false,
    repeat,
    max_concurrency: rt.maxConcurrency ?? null,
    prompts,
    providers,
    dataset_cases: tests,
    dataset_sha256_16: datasetBytes ? sha(datasetBytes) : null,
    planned_calls: planned,
    actual_results: results.length,
    cached_results: cached,
    provider_errors: errors,
    budget_matches_report: planned === results.length,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const file = args.find((a) => !a.startsWith("--") && a !== opt("--dataset") && a !== opt("--out"));
  if (!file) {
    console.error("usage: node scripts/run-metadata.mjs <report.json> [--dataset file] [--out file]");
    process.exit(2);
  }
  const ds = opt("--dataset");
  const meta = buildMetadata(JSON.parse(readFileSync(file, "utf8")), { datasetBytes: ds ? readFileSync(ds) : undefined });
  const text = JSON.stringify(meta, null, 2);
  if (opt("--out")) writeFileSync(opt("--out"), `${text}\n`);
  console.log(text);
  process.exit(meta.budget_matches_report ? 0 : 1);
}
