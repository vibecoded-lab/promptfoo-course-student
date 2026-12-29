import { loadPolicies, retrieve } from "../src/retriever.mjs";

const question = process.argv.slice(2).join(" ");
const { documents, trace } = retrieve(question, loadPolicies(), 2);
console.log(`question: ${question}`);
console.log(`query_tokens: ${JSON.stringify(trace.query_tokens)}`);
console.log(`considered: ${trace.considered} eligible documents`);
console.log(documents.length ? `selected: ${documents.map((d) => `${d.id}=${d.score}`).join(", ")}` : "selected: (none)");
