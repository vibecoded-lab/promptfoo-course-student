# Module 3 quiz

1. Why is `contains: return` a weak assertion for a return-policy answer?
2. A fenced JSON answer passes `contains` but fails `is-json`. What does each result tell you?
3. Why do the oracles read the expected action and days from test vars and not from the prompt?
4. What is the difference between a failing assertion and a provider or infrastructure error?
5. Python `int("30")` succeeds. Why can that make an oracle wrong, and how did we expose it?
6. Why is agreement between two oracles not proof that both are right?
7. What does `factuality` measure, and what does it not measure?
8. Why must a model-graded assertion name its grader explicitly?
9. With `threshold: 0.8`, what happens to `pass:false, score 0.9`, `pass:true, score 0.7` and `pass:true, score 0.8`?
10. A judge agrees with humans on 64% of 11 cases. Why is the critical-miss count more important than that number?

## Answers
1. It passes any answer containing the word, including the wrong 14-day policy.
2. `contains` checks only text; `is-json` checks that the whole output is raw JSON. The fence is a contract violation.
3. The prompt is what the model sees; expectations in it could leak the answer or be influenced by it. Vars are visible to the assertion only.
4. A failing assertion means the answer did not meet a check; an error means the evaluation could not complete (for example a grader without a key). Never count an error as a pass.
5. It silently converts text or floats into integers, so the oracle accepts values the contract rejects. A shared table of human-reviewed verdicts showed two disagreements.
6. They may share the same blind spot; check against reviewed verdicts and review new cases.
7. Consistency of an answer with a reference; not completeness of required details.
8. Otherwise Promptfoo uses a default grader, which may need or use a paid key.
9. Fails (explicit pass false), fails (below threshold), passes (inclusive cutoff).
10. Agreement averages over easy cases; a critical false acceptance means a dangerous answer would ship.
