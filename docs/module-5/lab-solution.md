# Module 5 lab: solution notes

1. A schema violation is not a provider error. `raw.isError` is true with an input-validation message; the provider call itself succeeded.
2. Ownership is `order.customerId !== trustedContext.customerId`; the denial is identical for missing and foreign orders so existence is not disclosed.
3. "a clarification must not call a tool".
4. The planner's choice for a mixed request varies; report each observation. Three runs are three observations, not a pass rate. If it does not clarify, the finding is about the planner prompt, not the assertion.
5. A stopped server fails at discovery: `SERVICE_UNAVAILABLE`, no plan, no recorded call. The failing-call path is covered only by the offline test with an injected failing transport.
6. First wrong boundary, in order: input schema, planner validation, ownership rule, tool service, trace consistency.
