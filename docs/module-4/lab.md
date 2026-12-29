# Module 4 lab: diagnose a RAG failure by layer

Starting point: tag `lecture-4.5-end` (branch `my-module-4` from it). All commands are Bash. Lecture 4.3 onward needs Ollama with `nemotron-3-nano:4b`.

1. Add a new policy record to a COPY of the corpus (not `data/policies.json`) that is `current` and approved, about gift cards, and share two words with the return question. Predict, before running, whether it outranks `returns-v2`, then check with a unit test using `retrieve`.
2. Add a retrieval case with reviewed `relevant_ids` and `forbidden_ids` written before you run it. Run `configs/rag-retrieval.yaml` style evaluation and record precision@2 and recall@2.
3. Write one answer candidate that cites a retrieved ID but adds an unsupported promise. Run it with only the deterministic grounding check, then with the judge. Record which layer caught it.
4. Start `node src/server.mjs`, run `configs/rag-http.yaml`, then repeat with `OLLAMA_HOST=http://127.0.0.1:9`. Classify every failure: bad request, transport, retrieval, model or evaluator.
5. Write `reports/module-4-notes.md` with the first failed boundary for each case and the evidence (IDs, scores, status, trace stages).

Expected: at least one case fails for a reason that is not the model. Do not edit a label or a status code to make it pass.

See [lab-solution.md](lab-solution.md).
