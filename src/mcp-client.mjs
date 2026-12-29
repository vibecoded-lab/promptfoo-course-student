import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const SERVER_PATH = fileURLToPath(new URL("./mcp-server.mjs", import.meta.url));
export const REQUEST_TIMEOUT_MS = 10000;

// Connects to the real stdio server, runs fn(client), and always closes the transport.
export async function withMcpClient(fn, { env = {}, serverPath = SERVER_PATH } = {}) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [serverPath],
    env: { ...process.env, ...env },
    stderr: "pipe",
  });
  const client = new Client({ name: "techmart-client", version: "1.0.0" });
  try {
    await client.connect(transport, { timeout: REQUEST_TIMEOUT_MS });
    return await fn(client);
  } finally {
    await client.close();
  }
}

export const listTools = (client) => client.listTools(undefined, { timeout: REQUEST_TIMEOUT_MS });

export const callTool = (client, name, args) =>
  client.callTool({ name, arguments: args }, undefined, { timeout: REQUEST_TIMEOUT_MS });

// The tool returns its ToolResult as one JSON text block.
export function parseToolResult(response) {
  const text = response?.content?.find((part) => part.type === "text")?.text;
  return JSON.parse(text);
}
