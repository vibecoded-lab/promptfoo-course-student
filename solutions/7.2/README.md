# Solution 7.2

1. `|| true` makes the step exit 0 whether the evaluation passed, failed an assertion (exit 100) or crashed. The check would be green when a business rule is broken or a provider is unreachable, so it proves nothing.
2. Remove the `|| true`. Keep the command's own exit code, and put report upload in a separate step with `if: always()` (and `if-no-files-found: warn` so a missing report is visible). The run stays failed; the artifact is still collected.
3. The existing test "required checks are not allowed to fail silently" already rejects `continue-on-error` and `|| true` in `run:` steps. Note that the gate loop uses `|| code=$?`, which is allowed because it records the code and the next line asserts `test "$code" -eq 1`; your test must not reject that pattern.
