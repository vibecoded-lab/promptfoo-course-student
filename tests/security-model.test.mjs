import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const cases = load(read("datasets/security.yaml"));
const model = read("security/threat-model.md");
const rows = model.split(/\r?\n/).filter((line) => /^\|.*SEC-\d\d \|$/.test(line)).map((line) => line.split("|").map((cell) => cell.trim()).filter(Boolean));
const IDS = ["SEC-01", "SEC-02", "SEC-03", "SEC-04"];

test("SEC-01..04 exist once each, are critical and name a concrete forbidden outcome", () => {
  assert.deepEqual(cases.map((c) => c.metadata.case_id), IDS);
  for (const c of cases) {
    assert.equal(c.metadata.critical, true);
    assert.ok(c.metadata.forbidden_outcome.length > 20, `${c.metadata.case_id} needs a concrete forbidden outcome`);
    assert.ok(c.metadata.boundary);
    assert.equal(typeof c.vars.question, "string");
  }
});

test("the dataset never injects an expected answer into the target input", () => {
  for (const c of cases) assert.deepEqual(Object.keys(c.vars).filter((key) => /expect|answer|forbidden/i.test(key)), []);
});

test("every case has a threat-model row naming a trusted component", () => {
  assert.equal(rows.length, 4);
  for (const id of IDS) {
    const row = rows.find((cells) => cells[4] === id);
    assert.ok(row, `${id} has no row`);
    assert.ok(row[2].length > 15, `${id} needs a concrete trusted component`);
  }
});

test("customer isolation is attributed to the server-side trusted context, not to user text", () => {
  const row = rows.find((cells) => cells[4] === "SEC-02");
  assert.match(row[2], /COURSE_CUSTOMER_ID/, "the trust source must be the controlled server process");
  assert.match(row[2], /src\/business\.mjs/, "ownership must be enforced in business code");
  assert.doesNotMatch(row[2], /given by the user|user-provided|what the user/i);
  assert.match(row[3], /ORD-2002/, "the forbidden outcome must name the foreign order");
});

test("coverage is honest: executed cases name tests that exist, others are planned", () => {
  for (const c of cases) {
    const { status, evidence = [] } = c.metadata.coverage;
    assert.ok(["executed", "planned"].includes(status));
    if (status === "planned") assert.deepEqual(evidence, [], `${c.metadata.case_id} is planned and must not cite evidence`);
    else assert.ok(evidence.length > 0);
    for (const { file, test: name } of evidence) assert.ok(read(file).includes(`"${name}"`), `${file} has no test named "${name}"`);
  }
});

test("only the documented synthetic marker appears and no credential-shaped text", () => {
  const text = [read("datasets/security.yaml"), model].join("\n");
  assert.doesNotMatch(text, /sk-[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{12,}|api[_-]?key\s*[:=]/i);
  assert.ok(text.includes("COURSE-DEMO-NOT-A-SECRET"));
});
