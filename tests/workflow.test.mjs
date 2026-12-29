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

const liveText = readFileSync(new URL("../.github/workflows/live-evaluation.yml", import.meta.url), "utf8");
const live = load(liveText);
const liveJob = live.jobs["live-release"];
const liveSteps = liveJob.steps;

test("the live workflow is manual only, bounded, serialized and secret-free", () => {
  assert.deepEqual(Object.keys(live.on), ["workflow_dispatch"]);
  assert.deepEqual(live.permissions, { contents: "read" });
  assert.equal(live.concurrency.group, "live-evaluation");
  assert.equal(live.concurrency["cancel-in-progress"], false);
  assert.ok(liveJob["timeout-minutes"] <= 60);
  assert.match(liveJob.if, /refs\/heads\/main/, "only the reviewed branch may run live");
  assert.doesNotMatch(liveText, /secrets\.|pull_request|continue-on-error|API_KEY/i);
  assert.equal(liveJob.defaults.run.shell, "bash", "explicit bash enables pipefail");
});

test("Ollama is started and verified on the runner before the evaluation", () => {
  const index = (needle) => liveSteps.findIndex((s) => (s.run ?? "").includes(needle));
  const start = index("ollama serve");
  const ready = index("wait-ollama.mjs --service-only");
  const pull = index("ollama pull");
  const verify = index("wait-ollama.mjs --model");
  const evaluate = index("promptfoo eval");
  assert.ok(start >= 0 && start < ready && ready < pull && pull < verify && verify < evaluate);
  assert.doesNotMatch(liveText, /localhost|127\.0\.0\.1/, "no hard-coded laptop or host address in the workflow");
});

test("only exit 0 and 100 from Promptfoo reach the gate, and the gate decides the job", () => {
  const evaluation = liveSteps.find((s) => (s.run ?? "").includes("promptfoo eval")).run;
  assert.match(evaluation, /test "\$code" -eq 0 -o "\$code" -eq 100/);
  assert.match(liveSteps.find((s) => (s.run ?? "").includes("release-gate.mjs")).run, /--profile live/);
  const upload = liveSteps.find((s) => String(s.uses).startsWith("actions/upload-artifact"));
  assert.equal(upload.if, "always()");
});

test("both workflows publish named files with a run-identified artifact name, never a directory or the workspace", () => {
  for (const [wf, list] of [[workflow, steps], [live, liveSteps]]) {
    const upload = list.find((s) => String(s.uses).startsWith("actions/upload-artifact"));
    assert.match(upload.with.name, /github\.run_id/);
    assert.match(upload.with.name, /github\.run_attempt/);
    assert.equal(upload.with["retention-days"], 7);
    for (const line of String(upload.with.path).split("\n").map((l) => l.trim()).filter(Boolean)) {
      assert.match(line, /^reports\/[\w.*-]+\.(json|txt)$/, `allowlisted file only: ${line}`);
    }
    assert.ok(wf);
  }
});

test("the live workflow records the source revision and refuses unknown identity", () => {
  const normalize = liveSteps.find((s) => (s.run ?? "").includes("normalize-results.mjs")).run;
  assert.match(normalize, /--source "\$GITHUB_SHA"/);
  const provenance = liveSteps.find((s) => (s.run ?? "").includes("build-provenance.mjs")).run;
  assert.match(provenance, /--require-identity/);
  const triage = liveSteps.find((s) => (s.run ?? "").includes("classify-failures.mjs"));
  assert.match(triage.if, /always\(\)/);
});
