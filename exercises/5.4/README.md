# Exercise 5.4

1. Add a business test where the trusted context is `cust-blair` and `ORD-1001` is requested; it must be denied with the same public error.
2. Add an offline agent test where the tool call (not discovery) throws a timeout error. Show that `toolCalls` has one entry with `status: "error"`, the answer is the unavailable message, and no status words appear.
3. Reintroduce the staged defect and list which tests and which live case notice it.
