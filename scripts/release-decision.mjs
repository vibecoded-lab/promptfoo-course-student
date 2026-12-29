#!/usr/bin/env node
// Lecture 7.5: write the capstone release-or-hold recommendation from real evidence.
// Usage: node scripts/release-decision.mjs <normalized.json> <provenance.json> [--manifest m.json] [--out reports/release-decision.md]
// The verdict is computed, never typed: the release gate decides, and an incomplete candidate identity forces HOLD.
// Exit 0 = RELEASE recommended (bounded); 1 = HOLD; 2 = unreadable evidence. It never changes the manifest or the threshold.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { evaluateRelease } from "./release-gate.mjs";

export const LIMITS = [
  "The dataset is small (11 required cases) and cannot cover every future question.",
  "The verdict is one run of one local model on one machine, not a guarantee; repeating the run can change noncritical results.",
  "Assertions are deterministic; no judge was used, so semantic quality beyond them is not measured.",
  "Latency, tokens and cost were not measured and are unknown.",
  "A model, prompt, policy or data change invalidates this decision; a new evaluation is required.",
];

export function renderDecision(report, provenance, manifest) {
  const gate = evaluateRelease(report, manifest, { profile: "live" });
  const missing = provenance?.missing_identity ?? ["candidate.source_revision", "candidate.model"];
  const hold = gate.decision !== "RELEASE_ALLOWED" || missing.length > 0;
  const reasons = [...(gate.reasons ?? [])];
  if (missing.length) reasons.push(`candidate identity is incomplete (unknown ${missing.join(", ")}), so the checks cannot be reproduced for this candidate`);
  const c = provenance?.candidate ?? {};
  const counts = provenance?.rows ?? {};
  const lines = [
    `# Release decision: ${hold ? "HOLD" : "RELEASE (bounded)"}`,
    "",
    "## Candidate",
    `- Source revision: ${c.source_revision ?? "unknown"}`,
    `- Model: ${c.model ?? "unknown"} (serving identity: ${c.model_serving_identity ?? "unknown"})`,
    `- Dataset: ${c.dataset_version ?? report.versions?.dataset ?? "unknown"}; prompts: ${(c.prompt_ids ?? []).join(", ") || "unknown"}; providers: ${(c.provider_ids ?? []).join(", ") || "unknown"}`,
    `- Promptfoo ${c.promptfoo ?? "unknown"}; cache ${c.cache ?? "unknown"}; concurrency ${c.concurrency ?? "unknown"}; judge ${c.judge ?? "unknown"}`,
    `- Evaluation id: ${provenance?.run?.evaluation_id ?? report.run_id ?? "unknown"}`,
    "",
    "## Conditions (frozen manifest)",
    `- Required cases present: ${report.results.length} of ${manifest.required_cases.length} rows; gate decision ${gate.decision}`,
    `- Rows: ${counts.pass ?? "?"} pass, ${counts.fail ?? "?"} fail, ${counts.error ?? "?"} error`,
    `- Noncritical: ${gate.noncritical ? `${gate.noncritical.status} (${gate.noncritical.passed}/${gate.noncritical.total}, threshold ${manifest.noncritical_threshold})` : "n/a"}`,
    `- Live evidence required: ${(manifest.live_requires ?? []).join(", ")}; present: ${Object.entries(report.live_evidence ?? {}).filter(([, v]) => v === true).map(([k]) => k).join(", ") || "none"}`,
    "",
    "## Decision",
    hold ? "HOLD. Do not release this candidate." : "RELEASE under the stated policy, for this exact candidate only.",
    ...(reasons.length ? ["", "Blocking reasons:", ...reasons.map((r) => `- ${r}`)] : []),
    "",
    "## Limits",
    ...LIMITS.map((l) => `- ${l}`),
    "",
  ];
  return { text: lines.join("\n"), hold };
}

function main(argv) {
  const args = argv.slice(2);
  const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : d; };
  const manifestPath = flag("--manifest", "data/release-manifest.json");
  const out = flag("--out", "reports/release-decision.md");
  const [reportPath, provenancePath] = args;
  if (!reportPath || !provenancePath) { console.error("usage: release-decision.mjs <normalized.json> <provenance.json> [--manifest m] [--out file]"); return 2; }
  try {
    const { text, hold } = renderDecision(JSON.parse(readFileSync(reportPath, "utf8")), JSON.parse(readFileSync(provenancePath, "utf8")), JSON.parse(readFileSync(manifestPath, "utf8")));
    writeFileSync(out, text);
    console.log(`${hold ? "HOLD" : "RELEASE (bounded)"}: written to ${out}`);
    return hold ? 1 : 0;
  } catch (error) {
    console.error(`DECISION_FAILED: ${error.message}`);
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv));
