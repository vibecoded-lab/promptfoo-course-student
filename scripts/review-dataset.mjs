// Lecture 2.2: review a dataset BEFORE using it. Re-derives each case's expected outcome from the policy facts
// and checks stable IDs and required metadata. It never calls a model. Policy source: returns-v2 / damage-v1 (fictional).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "js-yaml";

const CATEGORIES = ["normal", "boundary", "ambiguous", "unsupported", "structured-output", "retrieval", "tool-selection", "ownership", "infrastructure", "injection"];
const RETURN_DAYS = 30;

export function derive(facts) {
  switch (facts?.topic) {
    case "window": return "state_window";
    case "damage": return "escalate";
    case "warranty": return "abstain";
    case "return":
      if (facts.opened || !facts.receipt || facts.days > RETURN_DAYS) return "not_eligible";
      return "eligible_to_request";
    default: return null;
  }
}

export function reviewDataset(cases) {
  const problems = [];
  const seen = new Set();
  cases.forEach((c, i) => {
    const m = c.metadata ?? {};
    const id = m.case_id ?? `#${i + 1}`;
    const bad = (msg) => problems.push({ id, msg });
    if (!m.case_id) bad("missing metadata.case_id");
    else if (seen.has(m.case_id)) bad("duplicate case_id");
    seen.add(m.case_id);
    if (typeof m.critical !== "boolean") bad("metadata.critical must be true or false");
    if (!CATEGORIES.includes(m.category)) bad(`unknown category ${JSON.stringify(m.category)}`);
    if (!m.policy_source) bad("missing metadata.policy_source");
    if (!c.vars?.question) bad("missing vars.question");
    if (!Array.isArray(c.assert) || c.assert.length === 0) bad("no assertions");
    const want = derive(m.facts);
    if (want === null) bad("facts.topic must be window, return, damage or warranty");
    else if (m.expected !== want) bad(`expected "${m.expected}" but the policy facts give "${want}"`);
  });
  return problems;
}

export function main(argv) {
  const file = argv[0];
  if (!file) {
    console.error("usage: node scripts/review-dataset.mjs <dataset.yaml>");
    return 2;
  }
  const cases = load(readFileSync(resolve(file), "utf8"));
  const problems = reviewDataset(cases);
  for (const p of problems) console.log(`FAIL ${p.id}: ${p.msg}`);
  console.log(problems.length ? `Dataset review FAILED (${problems.length}) in ${file}` : `Dataset review OK: ${cases.length} cases in ${file}`);
  return problems.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
