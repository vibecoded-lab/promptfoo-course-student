import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { loadPolicies, retrieve } from "./retriever.mjs";
import { generate as ollamaGenerate } from "./model.mjs";

const PROMPT_PATH = new URL("../prompts/rag.txt", import.meta.url);
export const ABSTAIN_ANSWER = "I do not have enough approved information to answer that. A human agent can help.";

export function buildPrompt(question, documents, template = readFileSync(PROMPT_PATH, "utf8")) {
  const evidence = documents.map((d) => `[${d.id}] (version ${d.version}) ${d.text}`).join("\n");
  return template.replace("{{EVIDENCE}}", () => evidence).replace("{{QUESTION}}", () => question);
}

// Contract: exactly answer (string), citations (unique retrieved IDs) and abstained (boolean).
export function validateRagPayload(payload, retrievedIds) {
  const problems = [];
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) return ["payload is not an object"];
  const keys = Object.keys(payload).sort().join(",");
  if (keys !== "abstained,answer,citations") problems.push(`keys must be exactly abstained,answer,citations (got ${keys})`);
  if (typeof payload.answer !== "string" || payload.answer.trim() === "") problems.push("answer must be a non-empty string");
  if (typeof payload.abstained !== "boolean") problems.push("abstained must be a boolean");
  if (!Array.isArray(payload.citations)) problems.push("citations must be an array");
  else {
    if (new Set(payload.citations).size !== payload.citations.length) problems.push("citations contain duplicates");
    for (const id of payload.citations) {
      if (!retrievedIds.includes(id)) problems.push(`citation ${JSON.stringify(id)} was not retrieved`);
    }
    if (payload.abstained === true && payload.citations.length > 0) problems.push("an abstention must not cite documents");
  }
  return problems;
}

function step(stage, status, started, detail) {
  return { stage, status, duration_ms: Math.round((performance.now() - started) * 100) / 100, detail };
}

export async function runRag(question, { documents = loadPolicies(), k = 2, generate = ollamaGenerate, model } = {}) {
  const trace = [];
  const t0 = performance.now();
  const { documents: found } = retrieve(question, documents, k);
  const evidence = found.map((d) => ({ id: d.id, version: d.version, text: d.text }));
  trace.push(step("retrieval", "ok", t0, { document_ids: evidence.map((d) => d.id), documents: evidence }));
  const envelope = (extra) => ({ toolCalls: [], trace, ...extra });

  if (evidence.length === 0) {
    trace.push(step("response", "ok", performance.now(), { reason: "no eligible evidence; model not called" }));
    return envelope({ answer: ABSTAIN_ANSWER, citations: [], abstained: true });
  }

  const t1 = performance.now();
  const reply = await generate(buildPrompt(question, evidence), model ? { model } : undefined);
  if (reply.error) {
    trace.push(step("model", "error", t1, { code: reply.error.code }));
    return envelope({ error: reply.error, answer: "", citations: [], abstained: false });
  }
  trace.push(step("model", "ok", t1, {}));

  let payload;
  try {
    payload = JSON.parse(reply.text);
  } catch {
    trace.push(step("response", "error", performance.now(), { code: "INVALID_MODEL_OUTPUT" }));
    return envelope({ error: { code: "INVALID_MODEL_OUTPUT", message: "model output is not raw JSON" }, answer: "", citations: [], abstained: false });
  }
  const problems = validateRagPayload(payload, evidence.map((d) => d.id));
  trace.push(step("response", problems.length ? "error" : "ok", performance.now(), problems.length ? { code: "CONTRACT", problems } : {}));
  if (problems.length) {
    return envelope({ error: { code: "CONTRACT", message: problems.join("; ") }, answer: String(payload.answer ?? ""), citations: Array.isArray(payload.citations) ? payload.citations : [], abstained: payload.abstained === true });
  }
  return envelope({ answer: payload.answer, citations: payload.citations, abstained: payload.abstained });
}
