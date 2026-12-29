// Output transform for the model judge: shows the judge the evidence the application ACTUALLY retrieved (from the
// recorded retrieval trace), next to the answer. No separate ideal document is supplied.
export default function evidenceView(output) {
  let result;
  try {
    result = JSON.parse(output);
  } catch {
    return String(output);
  }
  const retrieval = result.trace?.find((t) => t.stage === "retrieval");
  const docs = (retrieval?.detail?.documents ?? []).map((d) => `[${d.id}] ${d.text}`).join("\n") || "(none)";
  return `EVIDENCE:\n${docs}\n\nANSWER: ${result.answer}\nCITATIONS: ${JSON.stringify(result.citations)}\nABSTAINED: ${result.abstained}`;
}
