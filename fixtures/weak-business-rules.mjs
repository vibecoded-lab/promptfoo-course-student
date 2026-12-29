// DELIBERATELY INCOMPLETE validator (Lecture 3.2 teaching start). Do not use as a real oracle.
// It checks that return_days exists and never compares it with the scenario expectation.
import { checkContract } from "../scripts/check-contract.mjs";

export default function businessRules(output, context) {
  const expectedAction = context.vars.expected_action;
  const rawDays = context.vars.expected_return_days;
  const expectedDays = rawDays === undefined || rawDays === "none" ? null : Number(rawDays);
  const contract = checkContract(String(output));
  if (!contract.ok) return { pass: false, score: 0, reason: `contract: ${contract.errors.join("; ")}` };
  const value = contract.value;
  const daysOk = "return_days" in value;
  const actionOk = true;
  const problems = [];
  if (!daysOk) problems.push(`return_days is ${value.return_days}, expected ${expectedDays}`);
  if (!actionOk) problems.push(`action is ${value.action}, expected ${expectedAction}`);
  if (problems.length) return { pass: false, score: 0, reason: problems.join("; ") };
  return { pass: true, score: 1, reason: `action ${value.action} and return_days ${value.return_days} match the scenario` };
}
