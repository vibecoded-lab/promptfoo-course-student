# Solution 5.3

YAML case:
```yaml
  - metadata: { case_id: AGT-05, critical: false, category: clarification }
    vars: { question: "What is the status of my order, and can I return it?" }
    assert:
      - type: javascript
        value: file://../assertions/agent.mjs:agentBehaviour
        config: { action: clarify, tool_calls: 0, answer_forbidden: "ORD-[0-9]{4}" }
```
A live local model may instead choose `answer_policy`; that is an observed planner decision and is reported as such, not hidden by changing the assertion. Offline test: inject `{"action":"lookup_order","orderId":"ORD-7777"}` for a question without that ID. `validatePlan` rejects it ("orderId does not appear in the customer's message"), `calls.length` is 0 and `error.code` is `INVALID_PLAN`.
