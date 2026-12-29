# Solution 4.2

Reference for "I received a damaged item, can I return it?": `damage-v1` and `returns-v2` (two relevant IDs). Tokens: `received`, `damaged`, `item`, `return`. Expected retrieval for k = 2: both IDs, so hits = 2, precision@2 = 1, recall@2 = 1. Hand check: `retrievalMetrics(["damage-v1","returns-v2"], ["damage-v1","returns-v2"], 2)` is `{precision_at_k: 1, recall_at_k: 1, hits: 2, k: 2}`. If only one is retrieved, precision@2 = 0.5 and recall = 0.5; with a single-ID reference and one slot filled precision stays 0.5 (fixed k).

Empty reference: there are no relevant documents to find, so a ratio would divide by zero (recall) and precision would be meaningless. Reporting 0 or 1 would silently pull averages in either direction; `null` plus the separate "retrieval must be empty" assertion keeps the abstention check explicit.

Run the retrieval config to confirm; paste observed values rather than these predictions into your notes.
