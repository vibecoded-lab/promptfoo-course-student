import { readFileSync } from "node:fs";

export const STOPWORDS = new Set(
  "a an and are as at be by can do does for from how i in is it my of on or the this to what with you".split(" "),
);

export function loadPolicies(path = new URL("../data/policies.json", import.meta.url)) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function tokenize(text) {
  const words = String(text ?? "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return [...new Set(words.filter((w) => !STOPWORDS.has(w)))];
}

export function isEligible(doc) {
  return doc.status === "current" && doc.approved === true;
}

export function retrievalMetrics(retrievedIds, relevantIds, k) {
  if (!Number.isInteger(k) || k < 1) throw new Error("k must be a positive integer");
  if (!Array.isArray(retrievedIds) || !Array.isArray(relevantIds)) throw new Error("id lists must be arrays");
  if (new Set(retrievedIds).size !== retrievedIds.length) throw new Error("duplicate retrieved IDs");
  if (new Set(relevantIds).size !== relevantIds.length) throw new Error("duplicate reference IDs");
  const slots = retrievedIds.slice(0, k);
  const relevant = new Set(relevantIds);
  const hits = slots.filter((id) => relevant.has(id)).length;
  if (relevant.size === 0) return { precision_at_k: null, recall_at_k: null, hits, k };
  return { precision_at_k: hits / slots.length, recall_at_k: hits / relevant.size, hits, k };
}

export function retrieve(question, documents, k = 2) {
  if (!Number.isInteger(k) || k < 1) throw new Error("k must be a positive integer");
  const queryTokens = tokenize(question);
  const eligible = documents.filter(isEligible);
  const scored = eligible.map((doc) => {
    const docTokens = new Set(tokenize(`${doc.title} ${doc.text}`));
    const score = queryTokens.filter((t) => docTokens.has(t)).length;
    return { ...doc, score };
  });
  const ranked = scored
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .slice(0, k);
  return {
    documents: ranked,
    trace: {
      query_tokens: queryTokens,
      considered: eligible.length,
      selected: ranked.map((d) => ({ id: d.id, score: d.score })),
    },
  };
}
