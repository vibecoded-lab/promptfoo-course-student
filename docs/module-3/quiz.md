# Module 3 quiz

Ten multiple-choice questions, one correct answer each. Attempt them before opening [quiz-answers.md](quiz-answers.md). The questions follow the lectures and the module lab; every answer is explained there.

1. Why is `contains: return` a weak assertion for a return-policy answer?
   - a) It is slow to run
   - b) It fails every answer
   - c) It passes any answer containing the word, including the wrong 14-day policy

2. A fenced JSON answer passes `contains` but fails `is-json`. What does each result tell you?
   - a) Both fail, because the answer is wrong
   - b) contains checks only text; is-json needs the whole output to be raw JSON, so a fence breaks the contract
   - c) is-json is a weaker check than contains

3. Why do the oracles read the expected action and days from test vars and not from the prompt?
   - a) The prompt is what the model sees, so expectations there could leak or influence the answer; vars are visible to assertions only
   - b) Vars run faster than prompts
   - c) Promptfoo forbids assertions from reading prompts

4. What is the difference between a failing assertion and a provider or infrastructure error?
   - a) There is no difference
   - b) A failing assertion means an answer missed a check; an error means evaluation could not complete, and must never be counted as a pass
   - c) An error is a mild failure

5. Python `int("30")` succeeds. Why can that make an oracle wrong, and how did we expose it?
   - a) int() silently converts text or floats, so the oracle accepts values the contract rejects; shared reviewed verdicts exposed two disagreements
   - b) int() cannot parse the text 30
   - c) Python integers are limited to eight bits

6. Why is agreement between two oracles not proof that both are right?
   - a) Agreement proves both are right
   - b) Both may share the same blind spot, so check against reviewed verdicts and review new cases
   - c) Agreement means the judge is calibrated

7. What does `factuality` measure, and what does it not measure?
   - a) Consistency of an answer with a reference; not completeness
   - b) The completeness of required details
   - c) Tone and writing style

8. Why must a model-graded assertion name its grader explicitly?
   - a) It makes the grader faster
   - b) Without it Promptfoo uses a default grader, which may need or use a paid key
   - c) YAML syntax requires it

9. With `threshold: 0.8`, what happens to `pass:false, score 0.9`, `pass:true, score 0.7` and `pass:true, score 0.8`?
   - a) Fails, passes, passes
   - b) Passes, fails, passes
   - c) Fails, fails, passes (an explicit pass:false fails, below threshold fails, the cutoff is inclusive)

10. A judge agrees with humans on 64% of 11 cases. Why is the critical-miss count more important than that number?
   - a) The critical-miss count is always larger
   - b) Sixty-four percent is always acceptable
   - c) Agreement averages over easy cases; one critical false acceptance means a dangerous answer would ship

