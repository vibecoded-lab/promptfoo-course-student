#!/usr/bin/env node
// Lecture 2.4: summarise a repeated matrix. One row per case, one column per provider/prompt pair, each cell "passes/repeats".
// Usage: node scripts/matrix-summary.mjs <report.json>
// Latency is averaged over fresh (non-cached) results only; a cached replay is not a measurement of inference time.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const caseId = (r) => r.testCase?.metadata?.case_id ?? String(r.description ?? "").split(" ")[0] ?? "?";

export function summarizeMatrix(report) {
  const cfg = report?.config ?? {};
  const results = report?.results?.results ?? [];
  const providerLabels = (cfg.providers ?? []).map((p) => p.label ?? p.id);
  // promptIdx indexes prompt x provider combinations, so read the label from the evaluated prompts list.
  const promptLabels = (report?.results?.prompts ?? cfg.prompts ?? []).map((p) => String(p.label ?? p.id).split(":")[0]);
  const colKey = (r) => {
    const pl = r.provider?.label ?? r.provider?.id ?? "?";
    const prl = promptLabels[r.promptIdx] ?? `prompt-${r.promptIdx}`;
    return `${pl}/${prl}`;
  };
  const columns = [];
  const cells = new Map();
  for (const r of results) {
    const col = colKey(r);
    if (!columns.includes(col)) columns.push(col);
    const key = `${caseId(r)}|${col}`;
    const c = cells.get(key) ?? { pass: 0, n: 0, errors: 0 };
    c.n += 1;
    if (r.error && r.failureReason !== 1) c.errors += 1;
    else if (r.success) c.pass += 1;
    cells.set(key, c);
  }
  const ids = [...new Set(results.map(caseId))];
  const totals = columns.map((col) => {
    const mine = results.filter((r) => colKey(r) === col);
    const fresh = mine.filter((r) => !r.response?.cached && r.latencyMs != null);
    return {
      col,
      pass: mine.filter((r) => r.success).length,
      n: mine.length,
      fresh: fresh.length,
      cached: mine.filter((r) => r.response?.cached).length,
      mean_latency_ms: fresh.length ? Math.round(fresh.reduce((a, r) => a + r.latencyMs, 0) / fresh.length) : null,
    };
  });
  return { providerLabels, promptLabels, columns, ids, cells, totals };
}

export function formatMatrix({ columns, ids, cells, totals }) {
  const w = Math.max(14, ...columns.map((c) => c.length + 2));
  const lines = ["case".padEnd(8) + columns.map((c) => c.padEnd(w)).join("")];
  for (const id of ids) {
    lines.push(id.padEnd(8) + columns.map((c) => { const x = cells.get(`${id}|${c}`); return (x ? `${x.pass}/${x.n}${x.errors ? ` (${x.errors} err)` : ""}` : "-").padEnd(w); }).join(""));
  }
  lines.push("total".padEnd(8) + totals.map((t) => `${t.pass}/${t.n}`.padEnd(w)).join(""));
  lines.push("fresh".padEnd(8) + totals.map((t) => `${t.fresh} fresh, ${t.cached} cached`.padEnd(w)).join(""));
  lines.push("latency".padEnd(8) + totals.map((t) => (t.mean_latency_ms == null ? "n/a" : `${t.mean_latency_ms} ms mean`).padEnd(w)).join(""));
  return lines.join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: node scripts/matrix-summary.mjs <report.json>");
    process.exit(2);
  }
  console.log(formatMatrix(summarizeMatrix(JSON.parse(readFileSync(file, "utf8")))));
}
