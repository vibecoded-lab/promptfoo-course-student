import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";

const text = readFileSync(new URL("../.github/workflows/quality.yml", import.meta.url), "utf8");
const workflow = load(text);
const job = workflow.jobs["fast-checks"];
const steps = job.steps;
const commands = steps.map((s) => s.run ?? "").join("\n");

test("the pull-request workflow has least privilege, a timeout and no secrets", () => {
  assert.deepEqual(workflow.permissions, { contents: "read" });
  assert.equal(job["timeout-minutes"], 15);
  assert.ok(workflow.on.pull_request !== undefined && workflow.on.push.branches.includes("main"));
  assert.equal(workflow.on.pull_request_target, undefined, "pull_request_target would run fork code with repository privileges");
  assert.doesNotMatch(text, /secrets\.|OPENROUTER|DEEPSEEK|API_KEY/i);
});

test("required checks are not allowed to fail silently", () => {
  assert.doesNotMatch(text, /continue-on-error/);
  for (const s of steps) assert.doesNotMatch(s.run ?? "", /\|\|\s*true/);
});

test("the workflow runs the real scripts in a readable order", () => {
  const order = ["npm ci", "npm test", "npm run test:python", "npm run test:integration"].map((c) => commands.indexOf(c));
  assert.ok(order.every((i) => i >= 0));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.match(commands, /release-gate\.mjs fixtures\//);
  assert.doesNotMatch(commands, /ollama|openrouter/i, "no model call in the pull-request path");
});

test("reports are uploaded even after a failure, from declared paths only", () => {
  const upload = steps.find((s) => String(s.uses).startsWith("actions/upload-artifact"));
  assert.equal(upload.if, "always()");
  assert.equal(upload.with.path, "reports/ci-*.json");
  assert.equal(upload.with["retention-days"], 7);
});
