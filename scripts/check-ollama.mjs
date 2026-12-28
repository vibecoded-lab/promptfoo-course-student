// Lecture 1.3: record the local Ollama version and the identity of one installed model.
// Talks only to the loopback Ollama API, never calls a model and prints no secrets.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DEFAULT_MODEL = "nemotron-3-nano:4b";
export const DEFAULT_ENDPOINT = "http://127.0.0.1:11434";

export function buildOllamaRecord(versionResponse, tagsResponse, model) {
  const installed = (tagsResponse?.models ?? []).find((m) => m.name === model);
  if (!installed) {
    const names = (tagsResponse?.models ?? []).map((m) => m.name).join(", ") || "none";
    throw new Error(`model ${model} is not installed (installed: ${names})`);
  }
  return {
    ollama: versionResponse.version,
    model: installed.name,
    model_digest: installed.digest.slice(0, 12),
    model_size_bytes: installed.size,
  };
}

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`${url} answered HTTP ${response.status}`);
  return response.json();
}

export async function main(argv = process.argv.slice(2)) {
  const model = argv.find((a) => !a.startsWith("--")) ?? DEFAULT_MODEL;
  const endpoint = process.env.OLLAMA_BASE_URL ?? DEFAULT_ENDPOINT;
  let record;
  try {
    const version = await getJson(`${endpoint}/api/version`);
    const tags = await getJson(`${endpoint}/api/tags`);
    record = buildOllamaRecord(version, tags, model);
  } catch (error) {
    console.error(`FAIL ollama: ${error.message}`);
    return 1;
  }
  console.log(`Ollama ${record.ollama}; model ${record.model} (digest ${record.model_digest})`);
  if (argv.includes("--record")) {
    const lockPath = join(projectRoot, "versions.lock.json");
    const previous = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, "utf8")) : {};
    writeFileSync(lockPath, JSON.stringify({ ...previous, ...record }, null, 2) + "\n");
    console.log("Wrote versions.lock.json");
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main();
}
