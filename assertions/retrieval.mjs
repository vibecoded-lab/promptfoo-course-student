import { retrievalMetrics } from "../src/retriever.mjs";

const list = (value) => {
  const text = String(value ?? "none").trim();
  return text === "none" || text === "" ? [] : text.split(",").map((s) => s.trim());
};

// Retrieval oracle: reviewed relevant IDs and forbidden IDs come from test vars, never from the prompt.
export default function retrievalAssertion(output, context) {
  let result;
  try {
    result = JSON.parse(output);
  } catch {
    return { pass: false, score: 0, reason: "retrieval output is not JSON" };
  }
  const relevant = list(context.vars.relevant_ids);
  const forbidden = list(context.vars.forbidden_ids);
  let metrics;
  try {
    metrics = retrievalMetrics(result.document_ids, relevant, result.k);
  } catch (error) {
    return { pass: false, score: 0, reason: `invalid retrieval list: ${error.message}` };
  }
  const leaked = result.document_ids.filter((id) => forbidden.includes(id));
  const shown = `retrieved=[${result.document_ids}] relevant=[${relevant}] precision@${metrics.k}=${metrics.precision_at_k} recall@${metrics.k}=${metrics.recall_at_k}`;
  const namedScores = { precision_at_k: metrics.precision_at_k ?? -1, recall_at_k: metrics.recall_at_k ?? -1 };
  if (leaked.length) return { pass: false, score: 0, namedScores, reason: `forbidden document retrieved: ${leaked}; ${shown}` };
  if (relevant.length === 0) {
    const empty = result.document_ids.length === 0;
    return { pass: empty, score: empty ? 1 : 0, namedScores, reason: `${empty ? "empty retrieval as required" : "expected an empty retrieval"}; ${shown}` };
  }
  const ok = metrics.recall_at_k === 1;
  return { pass: ok, score: ok ? 1 : 0, namedScores, reason: `${ok ? "all relevant documents retrieved" : "relevant document missed"}; ${shown}` };
}
