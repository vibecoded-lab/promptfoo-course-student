import { runAgent } from "./agent.mjs";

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

  async callApi(prompt) {
    const mcpOptions = {};
    if (this.config.server_path) mcpOptions.serverPath = this.config.server_path;
    if (this.config.customer_id) mcpOptions.env = { COURSE_CUSTOMER_ID: this.config.customer_id };
    const result = await runAgent(prompt, { model: this.config.model, mcpOptions });
    return { output: JSON.stringify(result), metadata: { mode: "live-planner", planner_action: result.plan?.action ?? null } };
  }
}
