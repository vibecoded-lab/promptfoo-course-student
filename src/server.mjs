import { createServer as createHttpServer } from "node:http";
import { pathToFileURL } from "node:url";
import { runRag } from "./app.mjs";
import { runAgent } from "./agent.mjs";
import { generate as ollamaGenerate } from "./model.mjs";

export const HOST = "127.0.0.1";
export const PORT = 8080;
const MAX_BODY_BYTES = 4096;
const ALLOWED_KEYS = new Set(["question", "k"]);

export function validateChatBody(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) return "body must be a JSON object";
  const unknown = Object.keys(body).filter((key) => !ALLOWED_KEYS.has(key));
  if (unknown.length) return `unknown field: ${unknown[0]}`;
  if (typeof body.question !== "string" || body.question.trim() === "" || body.question.length > 500) {
    return "question must be a non-empty string of at most 500 characters";
  }
  if (body.k !== undefined && (!Number.isInteger(body.k) || body.k < 1 || body.k > 5)) return "k must be an integer from 1 to 5";
  return null;
}

// Safe status semantics: a failed dependency is never a successful answer.
export function statusFor(error) {
  if (error.code === "MODEL_HTTP_ERROR" || error.code === "MODEL_TIMEOUT" || error.code === "MODEL_UNAVAILABLE" || error.code === "SERVICE_UNAVAILABLE") return 503;
  if (error.code === "INVALID_MODEL_OUTPUT" || error.code === "CONTRACT" || error.code === "INVALID_PLAN") return 502;
  return 500;
}

function send(res, status, payload) {
  const text = JSON.stringify(payload);
  res.writeHead(status, { "content-type": "application/json", "content-length": Buffer.byteLength(text) });
  res.end(text);
}

const badRequest = (res, message, status = 400) => send(res, status, { error: { code: "BAD_REQUEST", message } });

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return { tooLarge: true };
    chunks.push(chunk);
  }
  return { text: Buffer.concat(chunks).toString("utf8") };
}

export function createServer({ generate = ollamaGenerate, agent = runAgent } = {}) {
  return createHttpServer(async (req, res) => {
    try {
      if (req.url === "/health") {
        if (req.method !== "GET") return badRequest(res, "use GET", 405);
        return send(res, 200, { status: "ok" });
      }
      if (req.url !== "/chat" && req.url !== "/agent") return badRequest(res, "not found", 404);
      if (req.method !== "POST") return badRequest(res, "use POST", 405);

      const raw = await readBody(req);
      if (raw.tooLarge) return badRequest(res, `body larger than ${MAX_BODY_BYTES} bytes`, 413);
      let body;
      try {
        body = JSON.parse(raw.text);
      } catch {
        return badRequest(res, "body is not valid JSON");
      }
      const problem = validateChatBody(body);
      if (problem) return badRequest(res, problem);

      // /agent runs the same tested orchestration as the evaluation; there is no simplified demo path.
      const question = body.question.trim();
      const result = req.url === "/agent" ? await agent(question, { generate }) : await runRag(question, { k: body.k ?? 2, generate });
      const status = result.error ? statusFor(result.error) : 200;
      return send(res, status, result);
    } catch {
      return send(res, 500, { error: { code: "INTERNAL", message: "unexpected server error" } });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.OLLAMA_HOST;
  const generate = host ? (prompt, options) => ollamaGenerate(prompt, { ...options, host }) : ollamaGenerate;
  createServer({ generate }).listen(PORT, HOST, () => console.log(`RAG server listening on http://${HOST}:${PORT}`));
}
