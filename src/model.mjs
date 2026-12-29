// Live adapter for the local Ollama chat API. Errors are returned as safe codes, never raw responses or headers.
export async function generate(prompt, { model = "nemotron-3-nano:4b", host = "http://127.0.0.1:11434", timeoutMs = 120000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${host}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        think: false,
        format: "json",
        options: { temperature: 0, num_predict: 512 },
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!response.ok) return { error: { code: "MODEL_HTTP_ERROR", message: `model server answered HTTP ${response.status}` } };
    const body = await response.json();
    return { text: String(body?.message?.content ?? "") };
  } catch (error) {
    const code = error?.name === "AbortError" ? "MODEL_TIMEOUT" : "MODEL_UNAVAILABLE";
    return { error: { code, message: code === "MODEL_TIMEOUT" ? "model request timed out" : "model server is not reachable" } };
  } finally {
    clearTimeout(timer);
  }
}
