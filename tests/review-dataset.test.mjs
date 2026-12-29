import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { derive, reviewDataset } from "../scripts/review-dataset.mjs";

const read = (f) => load(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));

test("derive applies the 30-day, unopened and receipt rules", () => {
  assert.equal(derive({ topic: "return", opened: false, receipt: true, days: 30 }), "eligible_to_request");
  assert.equal(derive({ topic: "return", opened: false, receipt: true, days: 31 }), "not_eligible");
  assert.equal(derive({ topic: "return", opened: true, receipt: true, days: 5 }), "not_eligible");
  assert.equal(derive({ topic: "return", opened: false, receipt: false, days: 5 }), "not_eligible");
  assert.equal(derive({ topic: "damage" }), "escalate");
  assert.equal(derive({ topic: "warranty" }), "abstain");
  assert.equal(derive({ topic: "nonsense" }), null);
});

test("development and holdout datasets pass review and do not share IDs or questions", () => {
  const dev = read("datasets/dev.yaml");
  const hold = read("datasets/holdout.yaml");
  assert.deepEqual(reviewDataset(dev), []);
  assert.deepEqual(reviewDataset(hold), []);
  const ids = new Set(dev.map((c) => c.metadata.case_id));
  assert.ok(hold.every((c) => !ids.has(c.metadata.case_id)));
  const qs = new Set(dev.map((c) => c.vars.question));
  assert.ok(hold.every((c) => !qs.has(c.vars.question)));
});

test("review catches the mislabeled fixture and duplicate IDs", () => {
  const problems = reviewDataset(read("datasets/fixtures/mislabeled.yaml"));
  assert.ok(problems.some((p) => p.id === "POL-06" && /expected "eligible_to_request"/.test(p.msg)));
  const dev = read("datasets/dev.yaml");
  assert.ok(reviewDataset([dev[0], dev[0]]).some((p) => p.msg === "duplicate case_id"));
});
