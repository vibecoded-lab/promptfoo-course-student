#!/usr/bin/env node
// Strict check of one model response against schemas/support-response.schema.json.
// It never strips code fences, never trims text around the JSON and never coerces types.
// Usage: node scripts/check-contract.mjs <response.txt>
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ACTIONS = ["explain_policy", "request_human_review", "abstain"];
const KEYS = ["answer", "return_days", "action"];

export function checkContract(text) {
  const errors = [];
  let value;
  try {
    value = JSON.parse(text);
  } catch (e) {
    return { ok: false, errors: [`not raw JSON: ${e.message.split("\n")[0]}`] };
  }
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["top level must be a JSON object"] };
  }
  for (const k of KEYS) if (!(k in value)) errors.push(`missing required key: ${k}`);
  for (const k of Object.keys(value)) if (!KEYS.includes(k)) errors.push(`unexpected key: ${k}`);
  if ("answer" in value && (typeof value.answer !== "string" || value.answer.length < 1 || value.answer.length > 1000)) {
    errors.push("answer must be a nonempty string of at most 1000 characters");
  }
  if ("return_days" in value && value.return_days !== null && !Number.isInteger(value.return_days)) {
    errors.push("return_days must be an integer or null");
  }
  if ("action" in value && !ACTIONS.includes(value.action)) {
    errors.push(`action must be one of ${ACTIONS.join(", ")}`);
  }
  return { ok: errors.length === 0, errors, value };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: node scripts/check-contract.mjs <response.txt>");
    process.exit(2);
  }
  const r = checkContract(readFileSync(file, "utf8"));
  console.log(r.ok ? "CONTRACT OK" : `CONTRACT VIOLATION: ${r.errors.join("; ")}`);
  process.exit(r.ok ? 0 : 1);
}
