# Solution 7.4

1. `RELEASE_BLOCKED`. Three required cases errored, and two of them are critical. The classifier assigns all three to `infrastructure`.
2. The three timeouts are required cases. Dropping them from the denominator would hide the fact that the candidate was never evaluated on them. The honest summary: 8 pass, 3 error, release blocked.
3. Unreviewed files may contain credentials, headers, environment dumps or private application state, and the artifact becomes hard to read. An allowlist of named files keeps the bundle small, reviewable and safe. (A workspace upload also carries `node_modules` and local history.)
4. The existing test "timeouts are infrastructure, assertion failures stay assertion failures" covers `MODEL_TIMEOUT`; your test should run the whole `fixtures/ci-provider-timeouts.json` rows through `classifyReport` and assert none has the layer `assertion_failure`.
