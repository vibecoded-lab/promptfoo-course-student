# Module 7 lab solution

1. Critical failure: exit 1, `critical case failed: SEC-02`. Missing case: exit 1, a required case has no result. A good-looking average never offsets either.
2. A row in `error` is not a pass and not counted as a passing noncritical row: with 3 noncritical rows and one error the rate is 2/3, below 0.9, so the decision is `RELEASE_BLOCKED`. If the errored row is critical, it blocks directly.
3. `npm ci` fails first when the lockfile does not match `package.json`. Open the `quality-reports-<run id>-attempt-<attempt>` artifact for the ci reports.
4. `service_unreachable`, exit 1. The model never answered, so this is infrastructure, not a verdict on behaviour.
5. Without `--model` the identity is incomplete: the tool exits 1 because the result could not be reproduced for that candidate. With `--model` and a source it exits 0. Latency, tokens and cost stay `unknown`.
6. The three provider timeouts are infrastructure (`MODEL_TIMEOUT`). The repair belongs to the service or timeout configuration, not to a prompt or an assertion.
7. A complete recommendation maps each statement to a file: identity and counts to `provenance.json`, the gate reasons to the normalized report and manifest, the limits to the decision file. A justified HOLD is acceptable.
