# Solution 7.1

1. `RELEASE_BLOCKED`: `critical case failed: <ID>`. The 90 percent noncritical condition is met, but a failed critical case blocks release whatever the aggregate is.
2. `RELEASE_BLOCKED`: `missing required case <identity>`. The required set comes from the frozen manifest, so the missing row stays in the denominator. A percentage computed over the present rows would hide it.
3. The tests are the "critical failure" and "missing required case" tests already in `tests/release-gate.test.mjs`; your versions should assert `decision` and one specific reason string, not only the exit code.
