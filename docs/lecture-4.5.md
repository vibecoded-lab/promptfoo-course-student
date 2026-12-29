# Lecture 4.5: Evaluate the RAG app end to end

Follow along: `git switch -c my-lecture-4.5 lecture-4.5-start`, then `npm ci`. The live parts need Ollama with `nemotron-3-nano:4b`.

## What is added
- `src/server.mjs`: `GET /health`, `POST /chat` on `127.0.0.1:8080`. It calls the same tested `runRag` function. Body: `question` (required) and optional `k`; unknown keys, bad JSON and oversize bodies are rejected (400/413).
- Status semantics: unavailable model = 503, invalid model output or contract failure = 502, never a successful 200 answer.
- `scripts/probe-http.mjs`: request helper (`--mode health|rag`, `--question`, `--wait`). Exit 0 = 2xx, 1 = HTTP error, 2 = transport failure.
- `configs/rag-http.yaml`: Promptfoo `http` provider against the running server.
- `tests/http.integration.test.mjs`: 8 endpoint contracts with labelled test doubles; no Ollama needed.

## Run
```bash
node src/server.mjs
node scripts/probe-http.mjs --mode rag --question "What is the return policy?"
npx --no-install promptfoo eval -c configs/rag-http.yaml --no-cache --no-share --max-concurrency 1 -o reports/4.5-http.json
```
Controlled service failure: `OLLAMA_HOST=http://127.0.0.1:9 node src/server.mjs` makes the model unreachable (503 MODEL_UNAVAILABLE).

## Diagnosing a failure
Bad request (400/413), transport failure (probe exit 2), retrieval (trace `retrieval`), model (503/502 and trace `model`), or evaluator (judge). The JavaScript grounding check reports an application error; the model judge is not enough on its own.
