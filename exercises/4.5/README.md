# Exercise 4.5

1. Add a test that a request with `k: 0` is rejected with 400.
2. Start the server with `OLLAMA_HOST=http://127.0.0.1:9`, run `rag-http.yaml`, and classify each failure by layer (bad request, transport, retrieval, model, evaluator).
3. Explain why the model judge passed an empty answer while the JavaScript check failed, and which assertion should gate a release.

Do not change a status code to make an evaluation pass.
