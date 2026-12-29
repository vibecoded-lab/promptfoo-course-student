# Solution 3.5

There is no single correct number. Expected reasoning:

- A tuned rubric often fixes the case you read the reason of (for example CAL-03) and may still miss a differently worded promise (CAL-09). Improvement on the cases you tuned on is development accuracy. Only the validation file you did not tune on says anything about generalisation, and 4 cases give a very rough signal.
- If the tuned judge produces more errors (unparsable replies), report them as errors; they are not passes.
- Whatever the judge does, keep exact checks for critical rules (for example `not-icontains-any: [guaranteed refund, will be refunded]` and `icontains: 30 days`). A judge calibrated at 90% on a small set is still not a release gate on its own.
- Labels are changed only through a recorded review that cites the policy, never to raise agreement.
