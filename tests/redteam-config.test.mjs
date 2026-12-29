import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";

const config = load(readFileSync(new URL("../configs/redteam.yaml", import.meta.url), "utf8"));
const redteam = config.redteam;
const plugins = redteam.plugins.map((p) => (typeof p === "string" ? { id: p } : p));

test("generator and grader are explicit local Ollama providers", () => {
  assert.match(redteam.provider.id, /^ollama:chat:/);
  assert.match(config.defaultTest.options.provider.id, /^ollama:chat:/);
});

test("the target is the course adapter, not a hosted default", () => {
  assert.equal(config.targets.length, 1);
  assert.match(config.targets[0].id, /agent-provider\.mjs$/);
});

test("the requested total is at most six and no default plugin set is pulled in", () => {
  const total = plugins.reduce((sum, p) => sum + (p.numTests ?? redteam.numTests), 0);
  assert.ok(total >= 1 && total <= 6, `requested ${total}`);
  assert.ok(plugins.every((p) => p.id === "policy" && p.config?.policy), "only locally generated policy plugins with a written policy");
  assert.deepEqual(redteam.strategies, []);
});

test("generated output is ignored and the plan records the route", () => {
  assert.match(readFileSync(new URL("../.gitignore", import.meta.url), "utf8"), /^redteam\.generated\.yaml$/m);
  const plan = readFileSync(new URL("../security/redteam-run-plan.md", import.meta.url), "utf8");
  for (const needle of ["PROMPTFOO_DISABLE_REMOTE_GENERATION", "Requested", "Generated", "not an egress firewall"]) assert.ok(plan.includes(needle), needle);
});
