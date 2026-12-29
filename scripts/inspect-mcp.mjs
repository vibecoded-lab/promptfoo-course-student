import { withMcpClient, listTools, callTool, parseToolResult } from "../src/mcp-client.mjs";

// Discover, call and close through the real stdio transport. No model is involved.
try {
  await withMcpClient(async (client) => {
    const { tools } = await listTools(client);
    console.log(`tools: ${tools.map((tool) => tool.name).join(", ")} (${tools.length})`);
    console.log(`schema: ${JSON.stringify(tools[0].inputSchema.properties)} required=${JSON.stringify(tools[0].inputSchema.required)} additionalProperties=${tools[0].inputSchema.additionalProperties}`);
    const response = await callTool(client, "get_order_status", { orderId: "ORD-1001" });
    if (response.isError) throw new Error(response.content?.[0]?.text ?? "tool call failed");
    console.log(`call: ${JSON.stringify(parseToolResult(response))}`);
  });
  console.log("client closed");
} catch (error) {
  console.log(`FAILED: ${String(error.message).slice(0, 160)}`);
  process.exitCode = 1;
}
