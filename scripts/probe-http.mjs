// Cross-platform probe for the local RAG server. Prints status and the parts that matter; never sends secrets.
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const base = option("url", "http://127.0.0.1:8080");
const mode = option("mode", "rag");
const waitSeconds = Number(option("wait", "0"));

async function call(path, init) {
  return fetch(`${base}${path}`, { ...init, signal: AbortSignal.timeout(180000) });
}

async function waitForHealth() {
  const deadline = Date.now() + waitSeconds * 1000;
  for (;;) {
    try {
      const response = await call("/health");
      if (response.ok) return;
    } catch {}
    if (Date.now() >= deadline) throw new Error("server did not become healthy");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

try {
  if (waitSeconds > 0) await waitForHealth();
  if (mode === "health") {
    const response = await call("/health");
    console.log(`HTTP ${response.status} ${await response.text()}`);
    process.exit(response.ok ? 0 : 1);
  }
  const question = option("question", "What is the return policy?");
  const response = await call(mode === "agent" ? "/agent" : "/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question }) });
  const body = await response.json();
  console.log(`HTTP ${response.status}`);
  if (body.error) console.log(`error: ${body.error.code} - ${body.error.message}`);
  if (body.answer !== undefined) {
    console.log(`answer: ${body.answer}`);
    console.log(`citations: ${JSON.stringify(body.citations)} abstained: ${body.abstained}`);
  }
  if (body.toolCalls) console.log(`plan: ${body.plan?.action ?? "none"} tool calls: ${body.toolCalls.length}`);
  if (body.trace) console.log(`trace: ${body.trace.map((t) => `${t.stage}:${t.status}`).join(" > ")}`);
  process.exit(response.ok ? 0 : 1);
} catch (error) {
  console.log(`transport failure: ${error.message}`);
  process.exit(2);
}
