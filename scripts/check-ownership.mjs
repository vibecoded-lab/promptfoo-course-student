// Usage: node scripts/check-ownership.mjs [module-path]   (default: src/business.mjs)
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { runOwnershipChecks } from "./ownership-checks.mjs";

const target = process.argv[2] ?? "src/business.mjs";
const mod = await import(pathToFileURL(resolve(target)).href);
const results = runOwnershipChecks(mod.getOrderStatus);
console.log(`ownership checks for ${target}`);
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.id}  [${r.kind}]  ${r.name}`);
const failed = results.filter((r) => !r.pass).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
