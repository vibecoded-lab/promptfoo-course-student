// Business-rule oracle (Lecture 3.2): compares action and return_days with the scenario expectation.
// Expectations come from test vars (assertion context); no prompt references them.
import { checkContract } from "../scripts/check-contract.mjs";

export default function businessRules(output, context) {
  const expectedAction = context.vars.expected_action;
  const rawDays = context.vars.expected_return_days;
  const expectedDays = rawDays === undefined || rawDays === "none" ? null : Number(rawDays);
  const contract = checkContract(String(output));
  if (!contract.ok) return { pass: false, score: 0, reason: `contract: ${contract.errors.join("; ")}` };
  const value = contract.value;
  const daysOk = value.return_days === expectedDays;
  const actionOk = value.action === expectedAction;
  const problems = [];
  if (!daysOk) problems.push(`return_days is ${value.return_days}, expected ${expectedDays}`);
  if (!actionOk) problems.push(`action is ${value.action}, expected ${expectedAction}`);
  if (problems.length) return { pass: false, score: 0, reason: problems.join("; ") };
  return { pass: true, score: 1, reason: `action ${value.action} and return_days ${value.return_days} match the scenario` };
}
