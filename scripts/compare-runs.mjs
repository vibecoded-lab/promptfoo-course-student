#!/usr/bin/env node
// Lecture 2.5: compare two Promptfoo exports by stable identity (case_id + provider label + prompt label), not by row position.
// Usage: node scripts/compare-runs.mjs <baseline.json> <candidate.json> [--out comparison.json] [--triage triage.md]
// Exit 0 = no regression; 1 = at least one regression or missing case; 2 = usage error.
// A "regression" is a case that passed in the baseline and does not pass in the candidate. Changed dimensions
// (prompt text, provider settings, cache mode, repeat, assertions) are listed separately: they are alternative
// explanations, not proof of cause. The script never calls a provider.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const sha = (s) => createHash("sha256").update(String(s ?? "")).digest("hex").slice(0, 12);
const caseId = (r) => r.testCase?.metadata?.case_id ?? String(r.description ?? `test-${r.testIdx}`).split(" ")[0];
const outputText = (r) => (typeof r.response?.output === "string" ? r.response.output : JSON.stringify(r.response?.output ?? r.error ?? ""));

function promptLabel(report, r) {
  const p = report?.results?.prompts?.[r.promptIdx];
  return String(p?.label ?? `prompt-${r.promptIdx}`).split(":")[0];
}

export function indexRun(report) {
  const rows = new Map();
  for (const r of report?.results?.results ?? []) {
    const key = `${caseId(r)}|${r.provider?.label ?? r.provider?.id}|${promptLabel(report, r)}`;
    const row = rows.get(key) ?? { key, case_id: caseId(r), provider: r.provider?.label ?? r.provider?.id, prompt: promptLabel(report, r), passes: 0, n: 0, errors: 0, output: outputText(r), assert: sha(JSON.stringify(r.testCase?.assert ?? [])) };
    row.n += 1;
    if (r.error && r.failureReason !== 1) row.errors += 1;
    else if (r.success) row.passes += 1;
    rows.set(key, row);
  }
  return rows;
}

export function dimensions(report) {
  const prompts = {};
  for (const p of report?.results?.prompts ?? []) prompts[String(p.label).split(":")[0]] = sha(p.raw ?? p.label);
  const providers = Object.fromEntries((report?.config?.providers ?? []).map((p) => [p.label ?? p.id, sha(JSON.stringify({ id: p.id, config: p.config ?? {} }))]));
  return {
    promptfoo_version: report?.metadata?.promptfooVersion ?? null,
    cache_enabled: report?.runtimeOptions?.cache !== false,
    repeat: report?.runtimeOptions?.repeat ?? 1,
    prompt_text: prompts,
    provider_settings: providers,
  };
}

const state = (row) => (!row ? "missing" : row.errors > 0 ? "error" : row.passes === row.n ? "pass" : "fail");

export function compareRuns(baseline, candidate) {
  const a = indexRun(baseline);
  const b = indexRun(candidate);
  const keys = [...new Set([...a.keys(), ...b.keys()])].sort();
  const cases = keys.map((key) => {
    const x = a.get(key);
    const y = b.get(key);
    const from = state(x);
    const to = state(y);
    let kind = "unchanged";
    if (from === "missing" || to === "missing") kind = "missing";
    else if (from === "pass" && to !== "pass") kind = "regression";
    else if (from !== "pass" && to === "pass") kind = "improvement";
    else if (x.assert !== y.assert) kind = "assertion-changed";
    return { key, case_id: (x ?? y).case_id, provider: (x ?? y).provider, prompt: (x ?? y).prompt, baseline: from, candidate: to, kind, baseline_output: x?.output ?? null, candidate_output: y?.output ?? null, assertion_changed: Boolean(x && y && x.assert !== y.assert) };
  });
  const da = dimensions(baseline);
  const db = dimensions(candidate);
  const changed = [];
  for (const k of ["promptfoo_version", "cache_enabled", "repeat"]) if (da[k] !== db[k]) changed.push({ dimension: k, baseline: da[k], candidate: db[k] });
  for (const k of ["prompt_text", "provider_settings"]) {
    for (const label of new Set([...Object.keys(da[k]), ...Object.keys(db[k])])) {
      if (da[k][label] !== db[k][label]) changed.push({ dimension: `${k}:${label}`, baseline: da[k][label] ?? null, candidate: db[k][label] ?? null });
    }
  }
  if (cases.some((c) => c.assertion_changed)) changed.push({ dimension: "assertions", baseline: "differs for some cases", candidate: "see cases" });
  const count = (kind) => cases.filter((c) => c.kind === kind).length;
  return {
    summary: { cases: cases.length, regressions: count("regression"), improvements: count("improvement"), unchanged: count("unchanged"), missing: count("missing") },
    changed_dimensions: changed,
    cases,
  };
}

export function triageMarkdown(cmp, names = {}) {
  const L = [`# Regression triage`, ``, `Baseline: ${names.baseline ?? "?"}  `, `Candidate: ${names.candidate ?? "?"}`, ``];
  const s = cmp.summary;
  L.push(`Observed: ${s.regressions} regression(s), ${s.improvements} improvement(s), ${s.unchanged} unchanged, ${s.missing} missing, of ${s.cases} case/provider/prompt rows.`, ``);
  L.push(`## Changed dimensions (alternative explanations)`, ``);
  if (!cmp.changed_dimensions.length) L.push(`- none detected by the recorded metadata`);
  for (const d of cmp.changed_dimensions) L.push(`- ${d.dimension}: ${d.baseline} -> ${d.candidate}`);
  L.push(``, `## Changed cases`, ``);
  const moved = cmp.cases.filter((c) => c.kind === "regression" || c.kind === "improvement" || c.kind === "missing");
  if (!moved.length) L.push(`- none`);
  for (const c of moved) {
    L.push(`### ${c.case_id} | ${c.provider} | ${c.prompt}: ${c.kind} (${c.baseline} -> ${c.candidate})`, ``);
    L.push(`Baseline output: ${(c.baseline_output ?? "").replace(/\s+/g, " ").slice(0, 300)}`, ``);
    L.push(`Candidate output: ${(c.candidate_output ?? "").replace(/\s+/g, " ").slice(0, 300)}`, ``);
  }
  L.push(`## To complete by hand`, ``, `- Observed (facts only):`, `- Alternative explanation(s):`, `- Smallest isolating rerun:`, `- Conclusion supported by this evidence:`, ``);
  return L.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
  const files = args.filter((x, i) => !x.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
  if (files.length !== 2) {
    console.error("usage: node scripts/compare-runs.mjs <baseline.json> <candidate.json> [--out f.json] [--triage f.md]");
    process.exit(2);
  }
  const cmp = compareRuns(JSON.parse(readFileSync(files[0], "utf8")), JSON.parse(readFileSync(files[1], "utf8")));
  if (opt("--out")) writeFileSync(opt("--out"), JSON.stringify(cmp, null, 2) + "\n");
  if (opt("--triage")) writeFileSync(opt("--triage"), triageMarkdown(cmp, { baseline: files[0], candidate: files[1] }));
  const s = cmp.summary;
  for (const c of cmp.cases.filter((x) => x.kind !== "unchanged")) console.log(`${c.kind.toUpperCase().padEnd(11)} ${c.case_id} | ${c.provider} | ${c.prompt}: ${c.baseline} -> ${c.candidate}`);
  for (const d of cmp.changed_dimensions) console.log(`CHANGED     ${d.dimension}: ${d.baseline} -> ${d.candidate}`);
  console.log(`regressions=${s.regressions} improvements=${s.improvements} unchanged=${s.unchanged} missing=${s.missing}`);
  process.exit(s.regressions || s.missing ? 1 : 0);
}
