// Lecture 7.3: bounded readiness check for the Ollama service and one model.
// Polls the loopback Ollama API until the service answers and the model is installed, or until the timeout.
// Failure categories: service_unreachable (nothing answered) and model_missing (service up, model not installed).
// It never calls a model and never sleeps blindly past its deadline.
import { pathToFileURL } from "node:url";

export const DEFAULT_BASE_URL = "http://127.0.0.1:11434";

export async function checkOllama({ baseUrl = DEFAULT_BASE_URL, model, serviceOnly = false, timeoutMs = 60000, intervalMs = 2000, fetchFn = fetch, now = () => Date.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  if (!model && !serviceOnly) throw new Error("model is required");
  const deadline = now() + timeoutMs;
  let last = { ok: false, category: "service_unreachable", detail: "no attempt completed" };
  let attempts = 0;
  for (;;) {
    attempts += 1;
    try {
      const response = await fetchFn(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(Math.max(1000, Math.min(5000, deadline - now()))) });
      if (!response.ok) {
        last = { ok: false, category: "service_unreachable", detail: `HTTP ${response.status} from /api/tags` };
      } else {
        const body = await response.json();
        const names = (body.models ?? []).map((m) => m.name);
        if (serviceOnly) return { ok: true, category: "ready", detail: `service answered (${names.length} models installed)`, attempts };
        if (names.includes(model)) return { ok: true, category: "ready", detail: `model ${model} installed`, attempts };
        last = { ok: false, category: "model_missing", detail: `service is up but ${model} is not installed (${names.length} models present)` };
      }
    } catch (error) {
      last = { ok: false, category: "service_unreachable", detail: `no response from ${baseUrl}: ${error.cause?.code ?? error.name}` };
    }
    if (now() + intervalMs >= deadline) return { ...last, attempts };
    await sleep(intervalMs);
  }
}

function parseArgs(argv) {
  const args = { baseUrl: process.env.OLLAMA_BASE_URL ?? DEFAULT_BASE_URL, timeoutMs: 60000 };
  for (let i = 0; i < argv.length; i += 2) {
    if (argv[i] === "--service-only") { args.serviceOnly = true; i -= 1; }
    else if (argv[i] === "--model") args.model = argv[i + 1];
    else if (argv[i] === "--timeout") args.timeoutMs = Number(argv[i + 1]) * 1000;
    else if (argv[i] === "--base-url") args.baseUrl = argv[i + 1];
    else throw new Error(`unknown argument ${argv[i]}`);
  }
  return args;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const result = await checkOllama(args);
    console.log(`${result.ok ? "READY" : "NOT READY"} ${result.category}: ${result.detail} (attempts ${result.attempts})`);
    process.exit(result.ok ? 0 : 1);
  } catch (error) {
    console.error(`FAIL ${error.message}`);
    process.exit(2);
  }
}
