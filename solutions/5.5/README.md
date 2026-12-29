# Solution 5.5

1. `checkExecution` reports "an order lookup must not retrieve policy documents".
2. The planner's choice for a mixed request is a single live observation and may be `lookup_order` or `clarify`. The suite expects `clarify` because the course supports one primary action. A different result is a finding to report, and the planner prompt or the case, not the assertion, is what you would then change with evidence.
3. "real orchestration records at most one call and a trace that passes its own contract" fails because it counts real invocations of the injected transport. The live evaluation passes: the application records one call and one tool stage, so the trace is consistent with itself. Only an independent count at the transport sees the second call.
