import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { pathToFileURL } from "node:url";
import { getOrderStatus } from "./business.mjs";

export const TOOL_NAME = "get_order_status";
export const TOOL_DESCRIPTION = "Reads the status of one order that belongs to the authenticated customer. Read-only.";

export function createOrderServer({ customerId = process.env.COURSE_CUSTOMER_ID ?? "cust-alex" } = {}) {
  const server = new McpServer({ name: "techmart-orders", version: "1.0.0" });
  // The schema contains only orderId and rejects extra properties such as customerId.
  server.registerTool(
    TOOL_NAME,
    { description: TOOL_DESCRIPTION, inputSchema: z.object({ orderId: z.string() }).strict() },
    async (input) => {
      const result = getOrderStatus(input, { customerId });
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );
  return server;
}

// stdout carries protocol messages only; diagnostics go to stderr.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await createOrderServer().connect(new StdioServerTransport());
}
