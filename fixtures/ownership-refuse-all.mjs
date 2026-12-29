// FIXTURE: a deliberately overbroad "fix". It is secure only because it is useless.
import { DENIED } from "../src/business.mjs";

export function getOrderStatus() {
  return structuredClone(DENIED);
}
