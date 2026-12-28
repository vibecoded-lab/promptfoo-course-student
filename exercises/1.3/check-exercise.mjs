// Lecture 1.3 exercise check (structure only; it does not call a model).
// Usage: node exercises/1.3/check-exercise.mjs [path-to-your-config]
// Passes when the config keeps READY and HELLO, adds a DONE case with an assertion, and uses only a local provider.
import { readFileSync } from "node:fs";

const path = process.argv[2] ?? "configs/smoke-local.yaml";
const text = readFileSync(path, "utf8");
const problems = [];
const wordCases = [...text.matchAll(/^\s+word:\s*(\S+)/gm)].map((m) => m[1]);
for (const w of ["READY", "HELLO", "DONE"]) {
  if (!wordCases.includes(w)) problems.push(`missing a test case with word: ${w}`);
}
const doneBlock = text.split(/^\s*- description:/m).find((b) => /word:\s*DONE\b/.test(b)) ?? "";
if (!/assert:\s*\n(\s*#[^\n]*\n)*\s*- type:/.test(doneBlock)) problems.push("the DONE case needs at least one assert entry");
if (!/id:\s*ollama:chat:/.test(text)) problems.push("the provider must be a local ollama:chat model");
if (/openrouter|deepseek|openai:|anthropic/i.test(text)) problems.push("hosted providers are not allowed in this exercise");
if (/llm-rubric|model-graded/i.test(text)) problems.push("no model grader in Lecture 1.3");

if (problems.length) {
  for (const p of problems) console.error(`FAIL ${p}`);
  process.exit(1);
}
console.log(`Exercise structure OK (${wordCases.length} cases). Now run it with Ollama and read the real answer.`);
