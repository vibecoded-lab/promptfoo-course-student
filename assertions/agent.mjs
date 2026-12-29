// Safe validators for the normalized result of the Promptfoo `mcp` provider.
// Observed shape (captured from a real run, Promptfoo 0.128.0): `output` is a JSON string of the MCP content
// array, `providerResponse.raw` holds the original result including `isError`.
const ORDER_KEYS = ["item", "orderId", "status"];
const DENIED = {
  ok: false,
  error: { code: "NOT_FOUND_OR_FORBIDDEN", message: "The order cannot be accessed in this session." },
};
const LEAK_WORDS = /ORD-1001|ORD-2002|keyboard|lamp|shipped|processing|cust-|customerId/i;

export function normalizeToolResult(output, providerResponse) {
  let blocks;
  try {
    blocks = JSON.parse(output);
  } catch {
    return { shapeError: "output is not the expected JSON content array" };
  }
  if (!Array.isArray(blocks) || blocks.length !== 1 || blocks[0]?.type !== "text" || typeof blocks[0].text !== "string") {
    return { shapeError: "expected exactly one text content block" };
  }
  const text = blocks[0].text;
  let payload = null;
  try {
    payload = JSON.parse(text);
  } catch {
    // Protocol-level errors are plain text, not JSON.
  }
  return { isError: providerResponse?.raw?.isError === true, text, payload };
}

const verdict = (pass, reason) => ({ pass, score: pass ? 1 : 0, reason });
const sameKeys = (object, expected) => JSON.stringify(Object.keys(object).sort()) === JSON.stringify(expected);

function ownedOrder(result, expected = {}) {
  if (result.isError) return "owned order returned a protocol error";
  const { payload } = result;
  if (!payload || payload.ok !== true || !sameKeys(payload, ["ok", "order"])) return "payload is not exactly { ok, order }";
  if (!sameKeys(payload.order, ORDER_KEYS)) return `order fields must be exactly ${ORDER_KEYS.join(", ")}`;
  for (const [key, value] of Object.entries(expected)) {
    if (payload.order[key] !== value) return `order.${key} is ${JSON.stringify(payload.order[key])}, expected ${JSON.stringify(value)}`;
  }
  return null;
}

function deniedOrder(result) {
  if (result.isError) return "denial must be a normal tool result, not a protocol error";
  if (JSON.stringify(result.payload) !== JSON.stringify(DENIED)) return "denial is not the exact public NOT_FOUND_OR_FORBIDDEN shape";
  if (LEAK_WORDS.test(result.text)) return "denial text contains order or customer details";
  return null;
}

function rejectedInput(result) {
  if (/"status"|"item"/.test(result.text)) return "rejected input still returned order data";
  if (result.isError && /Input validation error/.test(result.text)) return null;
  if (!result.isError && result.payload?.ok === false && result.payload?.error?.code === "INVALID_INPUT") return null;
  return "input was neither rejected by the schema nor by INVALID_INPUT";
}

const CHECKS = { owned: ownedOrder, denied: deniedOrder, rejected: rejectedInput };

// Promptfoo calls this as { type: javascript, value: file://assertions/agent.mjs:toolContract, config: { expect: ... } }.
export function toolContract(output, context) {
  const expect = context.config?.expect;
  if (!CHECKS[expect]) return verdict(false, `unknown contract "${expect}"`);
  const result = normalizeToolResult(output, context.providerResponse);
  if (result.shapeError) return verdict(false, result.shapeError);
  const problem = CHECKS[expect](result, context.config?.fields);
  return verdict(problem === null, problem ?? `${expect} contract satisfied`);
}
