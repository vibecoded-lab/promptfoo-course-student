# Solution 1.4

**Why two free-router runs are not a controlled comparison.** `openrouter/free` selects a free model at random from those currently available, so run A and run B may have been answered by different models. The prompt, the cases and the temperature can be identical and the result still differs because the model changed. Availability and rate limits also vary over time. To compare models you need a named model for each side, the returned model identity recorded for every row, the same cases and settings, and repeated runs. A free router is useful for trying the workflow, not for measuring a model.

**Repeatability.** Dynamic routing removes a fixed model identity, so even `temperature: 0` cannot make runs repeatable. Record the returned identity if the response exposes it.

**Error kinds.**
- Missing key: authentication (`NEEDS_PRIVATE_KEY_ENTRY`, or 401/403).
- Rate limit: quota or provider (429, no free model available).
- Failed `contains` check: answer quality (an answer exists and the assertion disagrees).

The offline checks are expected to give exit codes 0, 0, and (disallowed configuration) 2; the non-interactive run gives 3.
