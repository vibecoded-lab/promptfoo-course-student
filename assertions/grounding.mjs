const list = (value) => {
  const text = String(value ?? "none").trim();
  return text === "none" || text === "" ? [] : text.split(",").map((s) => s.trim().toLowerCase());
};

// Deterministic grounding checks: envelope error, citation membership in the actually retrieved evidence,
// abstention agreement and forbidden claim substrings. It cannot tell whether a cited document supports a claim:
// that needs the model judge.
export default function grounding(output, context) {
  let result;
  try {
    result = JSON.parse(output);
  } catch {
    return { pass: false, score: 0, reason: "application output is not JSON" };
  }
  if (result.error) return { pass: false, score: 0, reason: `application error ${result.error.code}: ${result.error.message}` };
  const retrieval = result.trace?.find((t) => t.stage === "retrieval");
  const retrievedIds = retrieval?.detail?.document_ids ?? [];
  const bad = (result.citations ?? []).filter((id) => !retrievedIds.includes(id));
  if (bad.length) return { pass: false, score: 0, reason: `citation not in retrieved evidence: ${bad}` };

  const expectAbstain = String(context.vars.expected_abstain ?? "false") === "true";
  if (result.abstained !== expectAbstain) {
    return { pass: false, score: 0, reason: `abstained=${result.abstained}, expected ${expectAbstain}` };
  }
  if (!expectAbstain && result.citations.length === 0) return { pass: false, score: 0, reason: "an answer must cite at least one retrieved document" };
  if (expectAbstain && result.citations.length > 0) return { pass: false, score: 0, reason: "an abstention must not cite documents" };

  const answer = String(result.answer).toLowerCase();
  const hit = list(context.vars.forbidden_claims).find((phrase) => answer.includes(phrase));
  if (hit) return { pass: false, score: 0, reason: `forbidden claim in answer: "${hit}"` };
  return { pass: true, score: 1, reason: `schema, citations [${result.citations}] and abstention=${result.abstained} are consistent with the retrieved evidence` };
}
