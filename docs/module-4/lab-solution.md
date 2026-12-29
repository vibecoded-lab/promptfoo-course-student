# Module 4 lab: solution notes

1. A current approved record that shares words can outrank the useful policy (see `data/adversarial-documents.json` and the `KNOWN LIMIT` test). Metadata filtering does not remove it; the cause is ranking.
2. Write the labels first. With k=2, precision@2 is at most 0.5 when only one document is relevant, so judge the case on recall and forbidden IDs, not precision alone.
3. The deterministic check passes a valid citation with a false promise; the judge (with the retrieved evidence in view) should fail it. Record the judge's reason, and remember a 4B local judge is not calibrated for this case.
4. Server stopped: transport failure (probe exit 2). Model unreachable: HTTP 503 `MODEL_UNAVAILABLE`, trace stops at `model`. Malformed request: 400. Unsupported question: 200 with abstention and no model stage. The model judge may pass an empty answer; the grounding check fails it.
5. The first failed boundary is the first layer whose evidence is wrong: eligibility, ranking, generation, service or evaluator.
