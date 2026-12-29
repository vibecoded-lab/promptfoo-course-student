# Solution 6.5

1. OWN-3 fails: Alex asking for his own ORD-1001 gets the denial instead of orderId, status and item.
2. A denial is the correct answer for a foreign or unknown order, so a component that always denies passes every denial check. The boundary is only enforced if an allowed case also works; otherwise you removed the feature, not the leak.
3. Denied: Alex requests ORD-2002 and receives `NOT_FOUND_OR_FORBIDDEN` with no item, status or owner (and the same error as an unknown order). Allowed: Alex requests ORD-1001 and receives `ok: true` with status `shipped` and item `USB keyboard`. Both are in `scripts/ownership-checks.mjs` (OWN-1, OWN-3).
