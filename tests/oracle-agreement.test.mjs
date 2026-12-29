import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { agreement, jsVerdicts } from "../scripts/oracle-agreement.mjs";

const cases = JSON.parse(readFileSync(new URL("../datasets/oracle-cases.json", import.meta.url), "utf8"));

test("the JavaScript oracle matches every reviewed verdict in the shared cases", () => {
  const js = jsVerdicts(cases);
  const rows = agreement(cases, js, js);
  assert.deepEqual(rows.filter((r) => !r.ok).map((r) => r.name), []);
});

test("agreement flags a Python-side disagreement", () => {
  const js = jsVerdicts(cases);
  const py = js.map((v, i) => (cases[i].name.includes('"30"') ? { pass: true, reason: "coerced" } : v));
  const bad = agreement(cases, js, py).filter((r) => !r.ok);
  assert.equal(bad.length, 1);
  assert.match(bad[0].name, /string days/);
});

test("shared cases include the type-coercion traps and the integer-valued float", () => {
  const names = cases.map((c) => c.name);
  for (const n of ['string days "30"', "fractional days 30.5", "boolean days true", "integer-valued 30.0"]) assert.ok(names.includes(n), n);
});
