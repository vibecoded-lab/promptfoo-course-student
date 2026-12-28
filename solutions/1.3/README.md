# Solution 1.3

`smoke-local.yaml` adds the third case. Its regex `(^|\n)DONE\s*$` requires the output to end with a line that is exactly `DONE`.

- Establishes: the model's final line is `DONE`, not just a response that mentions the word somewhere.
- Does not establish: that nothing else was printed first (this model prints its reasoning), that the answer is correct policy content, or that other prompts behave the same way.
- A plain `contains: DONE` also passes in a real run, because the word appears in the reasoning text. That is why it is a connectivity check, not a quality check.
