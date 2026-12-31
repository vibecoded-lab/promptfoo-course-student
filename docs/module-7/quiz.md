# Module 7 quiz

Ten multiple-choice questions, one correct answer each. Attempt them before opening [quiz-answers.md](quiz-answers.md). The questions follow the lectures and the module lab; every answer is explained there.

1. Which three kinds of result can a release gate produce, and what do they mean?
   - a) Pass, fail and skip
   - b) Green, yellow and red scores
   - c) Allowed (exit 0), blocked (exit 1) and invalid input (exit 2); invalid evidence is never a pass

2. Why is a missing required case a block and not a smaller sample?
   - a) A missing case means that required behaviour was not observed at all
   - b) A smaller sample is acceptable
   - c) Missing cases are ignored

3. Why can an average pass rate not offset a critical failure?
   - a) A critical requirement is a condition, not a share; one privacy violation blocks the release
   - b) It can, if the average is above 90%
   - c) Averages decide every gate

4. Why does a pull-request check use no model and no secret?
   - a) Pull requests cannot use models
   - b) It must be deterministic, safe for a fork and reproducible without a local service
   - c) Models are free in pull requests

5. Why is the live evaluation workflow manual, read-only and serialized?
   - a) GitHub cannot schedule it
   - b) It is only for administrators
   - c) It needs an explicit trigger, minimal permissions, no overlap, and it depends on an installed service and takes time

6. What is the difference between a service-unreachable error and an assertion failure?
   - a) The service never produced an answer, so behaviour was not measured; an assertion failure means the answer was observed and wrong
   - b) There is no difference
   - c) Unreachable service means a failed assertion

7. Why must the candidate source revision and model be recorded?
   - a) It makes the report longer
   - b) A result can be reproduced and audited only for a named candidate
   - c) GitHub requires it

8. Why is `unknown` never replaced by 0 in provenance?
   - a) Zero is the default
   - b) Zero would claim a measurement; unknown records honestly that none was made
   - c) Unknown breaks JSON

9. Which layer owns a repeated model timeout, and which does not?
   - a) Infrastructure (service, timeout, capacity), not the prompt or the assertion
   - b) The prompt and the assertion
   - c) Neither layer

10. Why can a HOLD be the correct capstone result, and what does a RELEASE not prove?
   - a) HOLD is always a mistake
   - b) RELEASE proves the application is correct everywhere
   - c) Evidence may be insufficient or a critical failure may exist; a RELEASE covers only this candidate, one run, these cases and these limits

