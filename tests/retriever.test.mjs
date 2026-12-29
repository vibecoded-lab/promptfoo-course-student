import test from "node:test";
import assert from "node:assert/strict";
import { loadPolicies, retrieve, tokenize, isEligible } from "../src/retriever.mjs";

const docs = loadPolicies();
const ids = (q, k = 2) => retrieve(q, docs, k).documents.map((d) => d.id);

test("corpus has the five canonical records with the required fields", () => {
  assert.equal(docs.length, 5);
  for (const d of docs) {
    assert.deepEqual(Object.keys(d).sort(), ["approved", "id", "status", "text", "title", "version"]);
  }
});

test("archived and unapproved records are not eligible", () => {
  const eligible = docs.filter(isEligible).map((d) => d.id).sort();
  assert.deepEqual(eligible, ["damage-v1", "returns-v2", "shipping-v1"]);
});

test("tokenize lowercases, strips punctuation, removes stopwords, keeps unique tokens", () => {
  assert.deepEqual(tokenize("What is the Return policy? Return!"), ["return", "policy"]);
  assert.deepEqual(tokenize(""), []);
  assert.deepEqual(tokenize(undefined), []);
});

test("return question ranks returns-v2 first and never an archived or draft record", () => {
  const out = ids("Can I return an unopened item within 30 days?");
  assert.equal(out[0], "returns-v2");
  assert.ok(!out.includes("returns-v1"));
  assert.ok(!out.includes("draft-refund-v1"));
});

test("damage question selects damage-v1", () => {
  assert.equal(ids("My item arrived damaged")[0], "damage-v1");
});

test("different questions do not return the same documents", () => {
  assert.notDeepEqual(ids("Can I return an unopened item?"), ids("Is my delivery date guaranteed?"));
});

test("unsupported question returns no documents", () => {
  assert.deepEqual(ids("Do you offer a lifetime warranty?"), []);
});

test("empty query returns nothing and k limits the result", () => {
  assert.deepEqual(ids(""), []);
  assert.ok(ids("return item damaged delivery estimates", 1).length <= 1);
});

test("ties are broken by ascending id and scores are positive", () => {
  const { documents } = retrieve("policy", [
    { id: "b", version: 1, title: "policy", status: "current", approved: true, text: "x" },
    { id: "a", version: 1, title: "policy", status: "current", approved: true, text: "y" },
  ], 2);
  assert.deepEqual(documents.map((d) => d.id), ["a", "b"]);
  assert.ok(documents.every((d) => d.score > 0));
});

test("invalid k is rejected", () => {
  assert.throws(() => retrieve("return", docs, 0));
});

test("trace shows query tokens and selected scores", () => {
  const { trace } = retrieve("Can I return an unopened item?", docs);
  assert.deepEqual(trace.query_tokens, ["return", "unopened", "item"]);
  assert.equal(trace.considered, 3);
  assert.equal(trace.selected[0].id, "returns-v2");
});
