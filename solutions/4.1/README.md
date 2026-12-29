# Solution 4.1

Example miss: `Can I send my purchase back?` Tokens: `send`, `purchase`, `back`. `returns-v2` contains "purchase" (in "proof of purchase"), so it ranks; a query like `Can I send it back?` has tokens `send`, `back` and returns nothing, although the intent is a return.

`tests/retriever-limits.test.mjs`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { loadPolicies, retrieve } from "../src/retriever.mjs";

test("known limitation: paraphrase without shared words misses returns-v2", () => {
  const { documents } = retrieve("Can I send it back?", loadPolicies());
  assert.deepEqual(documents.map((d) => d.id), []);
});
```

Explanation: no query token appears in the document title or text, so the score is zero. A possible improvement (to be evaluated on a frozen holdout, not tuned on this case) is a small reviewed synonym map or an embedding retriever; either must be measured with precision and recall (Lecture 4.2).
