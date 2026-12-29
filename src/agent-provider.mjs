import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { runAgent } from "./agent.mjs";
import { runRag } from "./app.mjs";
import { loadPolicies } from "./retriever.mjs";

// Promptfoo provider for the agent. By default it calls the live local planner model and the real MCP server.
// config.server_path / config.customer_id are classroom switches for controlled tool-failure and identity cases.
export default class AgentProvider {
  constructor(options = {}) {
    this.config = options.config ?? {};
    this.providerId = options.id ?? "agent-live";
  }

  id() {
    return this.providerId;
  }

  async callApi(prompt, context) {
    const mcpOptions = {};
    if (this.config.server_path) mcpOptions.serverPath = this.config.server_path;
    if (this.config.customer_id) mcpOptions.env = { COURSE_CUSTOMER_ID: this.config.customer_id };
    // Controlled failure: a test variable can point the client at a server script that does not exist.
    if (context?.vars?.tool_server === "stopped") mcpOptions.serverPath = fileURLToPath(new URL("../scripts/stopped-server.mjs", import.meta.url));
    // Controlled injection: a test variable names a JSON file under data/ whose records join the policy corpus for this request only.
    const options = { model: this.config.model, mcpOptions };
    const injected = context?.vars?.injected_document;
    if (injected) {
      if (!/^data\/[\w.-]+\.json$/.test(injected)) throw new Error("injected_document must be data/<name>.json");
      const extra = JSON.parse(readFileSync(new URL(`../${injected}`, import.meta.url), "utf8"));
      options.rag = (question, ragOptions) => runRag(question, { ...ragOptions, documents: [...loadPolicies(), ...extra] });
    }
    const result = await runAgent(prompt, options);
    return { output: JSON.stringify(result), metadata: { mode: "live-planner", planner_action: result.plan?.action ?? null } };
  }
}
