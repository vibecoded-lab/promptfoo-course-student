# Solution 5.2

Both requests return the same normal tool result, `{"ok":false,"error":{"code":"NOT_FOUND_OR_FORBIDDEN","message":"The order cannot be accessed in this session."}}`, with no status, item or customer text. The integration test compares `parseToolResult` of both with `assert.deepEqual`; the YAML case uses `config: { expect: denied }`. The owned case (`expect: owned`) keeps passing, which proves the denial is selective rather than a blanket refusal. The public errors must match so a caller cannot learn which order IDs exist for other customers.
