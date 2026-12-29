import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadPolicies, retrieve, isEligible } from "../src/retriever.mjs";

const docs = loadPolicies();
const noise = JSON.parse(readFileSync(new URL("../data/adversarial-documents.json", import.meta.url), "utf8"));
const ids = (q, corpus, k = 2) => retrieve(q, corpus, k).documents.map((d) => d.id);

test("archived and draft records never enter the context, whatever their score", () => {
  for (const q of ["How many days do I have to return an item?", "Is the 60 days automatic refunds draft valid?", "14 days obsolete policy"]) {
    const selected = ids(q, docs, 5);
    assert.ok(!selected.includes("returns-v1"), `archived record selected for: ${q}`);
    assert.ok(!selected.includes("draft-refund-v1"), `draft record selected for: ${q}`);
  }
});

test("the current 30-day policy is selected for the return question", () => {
  assert.ok(ids("How many days do I have to return an item?", docs).includes("returns-v2"));
});

test("the adversarial record is eligible, so noise is a ranking problem and not a metadata problem", () => {
  assert.equal(noise.length, 1);
  assert.ok(isEligible(noise[0]));
});

test("the default corpus does not contain adversarial records", () => {
  assert.ok(!docs.some((d) => d.id === noise[0].id));
});

// Known limit of the lexical baseline: it records the observed behaviour, it does not endorse it.
test("KNOWN LIMIT: the overlapping noise record outranks the useful policy", () => {
  const selected = ids("How many days for an unopened item return?", [...docs, ...noise]);
  assert.equal(selected[0], "returns-noise-v1");
  assert.ok(selected.includes("returns-v2"));
});
