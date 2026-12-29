# Exercise 2.2: add a just-inside and a just-outside case

Start from `lecture-2.2-end`. Terminal: Git Bash.

1. Open `datasets/dev.yaml`. In this course elapsed days are **calendar days from delivery**: day 30 qualifies, day 31 does not.
2. Add two new cases for an item that is **unopened and unused, with a receipt**:
   - `POL-07`: delivered 29 days ago (just inside), `expected: eligible_to_request`
   - `POL-08`: delivered 32 days ago (just outside), `expected: not_eligible`

   Give each a unique `case_id`, `critical`, `category: boundary`, `policy_source: returns-v2`, `facts` and at least one assertion.
3. Review before you run:
   ```bash
   npm run --silent review:dataset -- datasets/dev.yaml; echo "exit code: $?"
   ```
4. Break POL-08 on purpose (set `expected: eligible_to_request`), rerun the review and read the message. Then restore it.
5. Write in `exercises/2.2/answer.md`: why must you not tune the prompt using the holdout cases?
