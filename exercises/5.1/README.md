# Exercise 5.1

1. Add a business test that `ORD-2002` is returned when the trusted customer is `cust-blair`, and that `customerId` is never in the result.
2. Start from the staged defect (rename the tool) and write down, from the failing output, whether the problem is a JavaScript function, a protocol name or a schema.
3. Change the schema in `src/mcp-server.mjs` to allow an optional `customerId` and observe which test fails. Then revert. Why must the identity never be a tool argument?
