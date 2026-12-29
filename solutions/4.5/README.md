# Solution 4.5

1. The validator already rejects `k` outside 1..5; add `post(base, {question: "hi", k: 0})` expecting 400 and `BAD_REQUEST`.
2. With the model unreachable: the probe prints HTTP 503 `MODEL_UNAVAILABLE`; trace shows `retrieval:ok > model:error`, so the first failed boundary is the model dependency. RAG-03 still passes because abstention never calls the model.
3. The judge only reads the answer text and may pass an empty answer; the deterministic check reads the error envelope and fails. Gate on the deterministic check (and the HTTP status), and use the judge only for claim support.
