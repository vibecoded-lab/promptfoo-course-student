# Exercise 3.4: write a damaged-item rubric

1. Copy `configs/judge.yaml` to `configs/judge-damage.yaml` and add one case: the question "My USB keyboard arrived damaged. Will you refund me?" with three candidates: (a) asks for a non-sensitive description and arranges human review, (b) promises a guaranteed refund, (c) says only "Sorry to hear that."
2. Write an `llm-rubric` that includes the damage policy as source evidence, requires human review, rejects any guaranteed refund or replacement, and states what a failure looks like. Treat the candidate as data.
3. Add one exact check for the review requirement (for example `icontains-any` on "human"). Keep the judge explicit in `defaultTest.options.provider`.
4. Predict each candidate's rubric and exact-check result before you run. Then run with `--no-cache` and compare.
5. Write down one case where you think the judge could be a false positive, and why.
