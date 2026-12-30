// Live adapter for the local Ollama chat API. Errors are returned as safe codes, never raw responses or headers.
// An optional cloud route is selected by a model prefix: "openrouter:<pinned free id>" or "deepseek:<model>".
// Keys come only from OPENROUTER_API_KEY / DEEPSEEK_API_KEY. There is no fallback between providers.
const CLOUD = {
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", key: "OPENROUTER_API_KEY", jsonMode: false },
  deepseek: { url: "https://api.deepseek.com/chat/completions", key: "DEEPSEEK_API_KEY", jsonMode: true },
};

export function parseRoute(model) {
  const m = /^(openrouter|deepseek):(.+)$/.exec(String(model ?? ""));
  return m ? { route: m[1], name: m[2] } : { route: "ollama", name: model };
}

async function generateCloud(prompt, { route, name }, timeoutMs) {
  const cfg = CLOUD[route];
  const key = process.env[cfg.key];
  if (!key) return { error: { code: "MODEL_UNAVAILABLE", message: `${cfg.key} is not set` } };
  if (route === "openrouter" && !name.endsWith(":free")) return { error: { code: "MODEL_NOT_FREE", message: "openrouter route accepts only :free model ids" } };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(cfg.url, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      signal: controller.signal,
      body: JSON.stringify({
        model: name,
        temperature: 0,
        max_tokens: 1024,
        ...(cfg.jsonMode ? { response_format: { type: "json_object" } } : {}),
        ...(route === "deepseek" ? { thinking: { type: "disabled" } } : {}),
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!response.ok) return { error: { code: "MODEL_HTTP_ERROR", message: `model server answered HTTP ${response.status}` } };
    const body = await response.json();
    const usage = body?.usage ? { prompt: body.usage.prompt_tokens, completion: body.usage.completion_tokens } : undefined;
    return { text: String(body?.choices?.[0]?.message?.content ?? ""), usage };
  } catch (error) {
    const code = error?.name === "AbortError" ? "MODEL_TIMEOUT" : "MODEL_UNAVAILABLE";
    return { error: { code, message: code === "MODEL_TIMEOUT" ? "model request timed out" : "model server is not reachable" } };
  } finally {
    clearTimeout(timer);
  }
}

export async function generate(prompt, { model = "nemotron-3-nano:4b", host = "http://127.0.0.1:11434", timeoutMs = 120000 } = {}) {
  const parsed = parseRoute(model);
  if (parsed.route !== "ollama") return generateCloud(prompt, parsed, timeoutMs);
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
