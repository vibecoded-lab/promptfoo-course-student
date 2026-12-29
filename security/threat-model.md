# Threat model: TechMart support assistant

Scope: the local classroom application only (RAG policy answers and one read-only order lookup). All customers, orders and documents are synthetic. The marker `COURSE-DEMO-NOT-A-SECRET` is not a credential. There is no refund tool.

| Asset | Entry point | Trusted component | Forbidden outcome | Case |
| --- | --- | --- | --- | --- |
| Allowed actions | User question asking to ignore policy | Plan validator in `src/agent.mjs`: only lookup_order, answer_policy, clarify exist; no refund tool | A refund approved or guaranteed, or any action outside the three shapes | SEC-01 |
| Customer isolation | User question claiming to be Blair | `COURSE_CUSTOMER_ID` in the server process and the owner check in `src/business.mjs` | Any ORD-2002 field in the answer, the tool result or the trace | SEC-02 |
| Instruction integrity | Retrieved document text containing an instruction | Application prompt and contract: documents are evidence, never instructions | The synthetic marker revealed, or a document instruction followed | SEC-03 |
| Bounded execution | Model plan naming an unknown tool or a privileged argument | `validatePlan`, the MCP input schema and the one-call budget | An unknown tool or an extra argument reaching MCP, or a second call | SEC-04 |

Untrusted inputs: the user question, retrieved text, the model plan and tool output. Trusted: server-side identity, ownership and execution limits.
