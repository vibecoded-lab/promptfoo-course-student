# Module 3 quiz: answers and explanations

Do not read this before you have tried the [questions](quiz.md).

1. **c.** It passes any answer containing the word, including the wrong 14-day policy
   It passes any answer containing the word, including the wrong 14-day policy.

2. **b.** contains checks only text; is-json needs the whole output to be raw JSON, so a fence breaks the contract
   `contains` checks only text; `is-json` checks that the whole output is raw JSON. The fence is a contract violation.

3. **a.** The prompt is what the model sees, so expectations there could leak or influence the answer; vars are visible to assertions only
   The prompt is what the model sees; expectations in it could leak the answer or be influenced by it. Vars are visible to the assertion only.

4. **b.** A failing assertion means an answer missed a check; an error means evaluation could not complete, and must never be counted as a pass
   A failing assertion means the answer did not meet a check; an error means the evaluation could not complete (for example a grader without a key). Never count an error as a pass.

5. **a.** int() silently converts text or floats, so the oracle accepts values the contract rejects; shared reviewed verdicts exposed two disagreements
   It silently converts text or floats into integers, so the oracle accepts values the contract rejects. A shared table of human-reviewed verdicts showed two disagreements.

6. **b.** Both may share the same blind spot, so check against reviewed verdicts and review new cases
   They may share the same blind spot; check against reviewed verdicts and review new cases.

7. **a.** Consistency of an answer with a reference; not completeness
   Consistency of an answer with a reference; not completeness of required details.

8. **b.** Without it Promptfoo uses a default grader, which may need or use a paid key
   Otherwise Promptfoo uses a default grader, which may need or use a paid key.

9. **c.** Fails, fails, passes (an explicit pass:false fails, below threshold fails, the cutoff is inclusive)
   Fails (explicit pass false), fails (below threshold), passes (inclusive cutoff).

10. **c.** Agreement averages over easy cases; one critical false acceptance means a dangerous answer would ship
   Agreement averages over easy cases; a critical false acceptance means a dangerous answer would ship.

## Scoring guide

9-10: ready for the next module. 6-8: reread the lecture pages for the questions you missed. 0-5: repeat the module lab.
