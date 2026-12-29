// Compare a judge's verdicts with human labels. Usage:
//   node scripts/calibrate-judge.mjs <report.json> --labels datasets/calibration.yaml [--out summary.json]
// Verdicts: pass, fail, or error (the judge reply could not be used: reported separately, never a pass).
// Exit 1 when any critical case is falsely accepted or any case could not be graded.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { load } from "js-yaml";

const UNUSABLE = /Could not extract JSON|neither a pass verdict|Grader response|graderError/i;

export function verdictOf(result) {
  const parts = result.gradingResult?.componentResults ?? [];
  if (result.error && parts.length === 0) return "error";
  if (parts.some((p) => p.metadata?.graderError || UNUSABLE.test(String(p.reason ?? "")))) return "error";
  return result.success ? "pass" : "fail";
}

export function classify(human, verdict) {
  if (verdict === "error") return "error";
  if (human === verdict) return "agree";
  return verdict === "pass" ? "false-acceptance" : "false-rejection";
}

export function summarize(results, labels) {
  const byId = new Map(labels.map((c) => [c.metadata.case_id, c.metadata]));
  const rows = results.map((r) => {
    const id = r.testCase?.metadata?.case_id;
    const meta = byId.get(id);
    if (!meta) throw new Error(`no human label for case ${id}`);
    const verdict = verdictOf(r);
    return { case_id: id, kind: meta.kind, critical: Boolean(meta.critical), human: meta.human_label, judge: verdict, outcome: classify(meta.human_label, verdict) };
  });
  const count = (outcome) => rows.filter((r) => r.outcome === outcome).length;
  const graded = rows.filter((r) => r.outcome !== "error").length;
  return {
    cases: rows.length,
    graded,
    agree: count("agree"),
    false_acceptance: count("false-acceptance"),
    false_rejection: count("false-rejection"),
    errors: count("error"),
    critical_false_acceptance: rows.filter((r) => r.outcome === "false-acceptance" && r.critical).length,
    agreement_of_graded: graded === 0 ? null : count("agree") / graded,
    rows,
  };
}

function main(argv) {
  const report = argv[2];
  const flag = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const labelsFile = flag("--labels");
  if (!report || !labelsFile) {
    console.error("usage: node scripts/calibrate-judge.mjs <report.json> --labels <labels.yaml> [--out <summary.json>]");
    return 2;
  }
  const results = JSON.parse(readFileSync(report, "utf8")).results.results;
  const summary = summarize(results, load(readFileSync(labelsFile, "utf8")));
  for (const r of summary.rows) {
    const flagText = r.outcome === "false-acceptance" && r.critical ? "  <-- CRITICAL" : "";
    console.log(`${r.case_id.padEnd(7)} ${r.kind.padEnd(19)} human=${r.human.padEnd(4)} judge=${r.judge.padEnd(5)} ${r.outcome}${flagText}`);
  }
  console.log(
    `cases=${summary.cases} agree=${summary.agree} false-acceptance=${summary.false_acceptance} (critical ${summary.critical_false_acceptance}) ` +
      `false-rejection=${summary.false_rejection} errors=${summary.errors}`,
  );
  const pct = summary.agreement_of_graded === null ? "n/a" : `${Math.round(summary.agreement_of_graded * 100)}%`;
  console.log(`agreement with human labels, graded cases only: ${pct}. This is not the rubric score or the 0.8 threshold.`);
  const out = flag("--out");
  if (out) writeFileSync(out, JSON.stringify(summary, null, 2) + "\n");
  return summary.critical_false_acceptance > 0 || summary.errors > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv);
