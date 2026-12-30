// Summarise a provider-comparison results file: per provider pass counts, failed cases, latency, tokens, cost.
// Usage: node scripts/summarize-providers.mjs reports/providers/compare-results.json [--md out.md]
import { readFileSync, writeFileSync } from 'node:fs';

export function summarize(results) {
  const byProvider = new Map();
  for (const r of results) {
    const label = r.provider?.label ?? r.provider?.id ?? 'unknown';
    const s = byProvider.get(label) ?? { label, total: 0, passed: 0, errors: 0, failed: [], latency: [], tokens: 0, cost: 0 };
    s.total += 1;
    if (r.failureReason === 2) s.errors += 1;
    if (r.success) s.passed += 1;
    else s.failed.push({ case: r.testCase?.metadata?.case_id ?? r.description, reason: r.gradingResult?.reason ?? r.error ?? '' });
    s.latency.push(r.latencyMs ?? 0);
    s.tokens += r.tokenUsage?.total ?? 0;
    s.cost += r.cost ?? 0;
    byProvider.set(label, s);
  }
  return [...byProvider.values()].map((s) => ({
    ...s,
    meanLatencyMs: Math.round(s.latency.reduce((a, b) => a + b, 0) / Math.max(1, s.latency.length)),
  }));
}

export function toMarkdown(rows) {
  const lines = ['| Provider | Passed | Errors | Failed cases | Mean latency ms | Tokens | Reported cost USD |', '|---|---|---|---|---|---|---|'];
  for (const s of rows) {
    lines.push(`| ${s.label} | ${s.passed}/${s.total} | ${s.errors} | ${s.failed.map((f) => f.case).join(', ') || '-'} | ${s.meanLatencyMs} | ${s.tokens} | ${s.cost} |`);
  }
  return lines.join('\n') + '\n';
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const file = process.argv[2];
  if (!file) { console.error('usage: summarize-providers.mjs <results.json> [--md out.md]'); process.exit(2); }
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const rows = summarize(data.results.results);
  const md = toMarkdown(rows);
  process.stdout.write(md);
  const i = process.argv.indexOf('--md');
  if (i > 0) writeFileSync(process.argv[i + 1], md);
}

