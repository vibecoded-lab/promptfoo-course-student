# Module 4 lab: diagnose a RAG failure by layer

<!-- LAB-PREFACE:START (standard preface; the numbered tasks below are the lab) -->
| | |
|---|---|
| **Estimated time** | about 60-90 minutes |
| **Code checkpoint** | `lecture-4.5-end`: `git switch -c my-module-4 lecture-4.5-end` (your own branch; never edit the tag) |
| **Where to read this lab** | On `main` or in the guide worktree. The lab text is not inside the `lecture-4.5-end` code checkpoint; see [GETTING_STARTED.md](../GETTING_STARTED.md#2-the-guide-worktree-docs-exercises-labs-and-quizzes) |
| **Prerequisites** | Lectures 4.1-4.5 watched; Ollama with `nemotron-3-nano:4b` for steps 3-4. |
| **Provider** | Offline retrieval (steps 1-2); local Ollama (steps 3-4); optional DeepSeek add-on in [../PROVIDER_ADDONS.md](../PROVIDER_ADDONS.md) |
| **Terminal** | Bash (Git Bash on Windows) |
| **Solution** | [lab-solution.md](lab-solution.md) (try the lab first) |
<!-- LAB-PREFACE:END -->

1. Add a new policy record to a COPY of the corpus (not `data/policies.json`) that is `current` and approved, about gift cards, and share two words with the return question. Predict, before running, whether it outranks `returns-v2`, then check with a unit test using `retrieve`.
2. Add a retrieval case with reviewed `relevant_ids` and `forbidden_ids` written before you run it. Run `configs/rag-retrieval.yaml` style evaluation and record precision@2 and recall@2.
3. Write one answer candidate that cites a retrieved ID but adds an unsupported promise. Run it with only the deterministic grounding check, then with the judge. Record which layer caught it.
4. Start `node src/server.mjs`, run `configs/rag-http.yaml`, then repeat with `OLLAMA_HOST=http://127.0.0.1:9`. Classify every failure: bad request, transport, retrieval, model or evaluator.
5. Write `reports/module-4-notes.md` with the first failed boundary for each case and the evidence (IDs, scores, status, trace stages).

Expected: at least one case fails for a reason that is not the model. Do not edit a label or a status code to make it pass.

See [lab-solution.md](lab-solution.md).

<!-- LAB-FOOTER:START -->
## Acceptance criteria

Labels were written before running; at least one failure is attributed to a layer that is not the model; evidence (IDs, scores, status, trace stages) is quoted in `reports/module-4-notes.md`.

## Troubleshooting

- `node src/server.mjs` port busy: stop the earlier server (Ctrl+C) before starting another.
- Connection refused from the evaluation: the server is not running; that is transport, not retrieval.
- More in [../TROUBLESHOOTING.md](../TROUBLESHOOTING.md).

## Solution and next step

[lab-solution.md](lab-solution.md) holds the assessment criteria or answer outline. Then take the [Module 4 quiz](quiz.md); its answers are in [quiz-answers.md](quiz-answers.md).
<!-- LAB-FOOTER:END -->
