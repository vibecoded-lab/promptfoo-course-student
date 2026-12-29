# Solution 2.1

- Step 2: the checker exits **1** (`missing: customer_message`, plus a WARN that `question` is unused).
- Step 3: after a consistent rename the checker exits 0 and the eval passes (exit 0).
- Step 4: the template and case data are two halves of one contract. With one half renamed, Promptfoo renders an empty question and still passes, because the policy text inside the prompt already contains the words the assertions look for. A green result then says nothing about the intended scenario. The checker diagnoses the input at its boundary, before any model call.

Rule of thumb: when a result looks unrelated to the case, read the rendered prompt before judging the model.
