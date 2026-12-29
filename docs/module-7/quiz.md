# Module 7 quiz

1. Which three kinds of result can a release gate produce, and what do they mean?
2. Why is a missing required case a block and not a smaller sample?
3. Why can an average pass rate not offset a critical failure?
4. Why does a pull-request check use no model and no secret?
5. Why is the live evaluation workflow manual, read-only and serialized?
6. What is the difference between a service-unreachable error and an assertion failure?
7. Why must the candidate source revision and model be recorded?
8. Why is `unknown` never replaced by 0 in provenance?
9. Which layer owns a repeated model timeout, and which does not?
10. Why can a HOLD be the correct capstone result, and what does a RELEASE not prove?

## Answers
1. Allowed (exit 0), blocked (exit 1) and invalid input (exit 2); invalid evidence is never a pass.
2. A missing case means that required behaviour was not observed at all.
3. A critical requirement is a condition, not a share; one privacy violation blocks the release.
4. It must be deterministic, safe for a fork, and reproducible without a local service.
5. A model job costs time and depends on an installed service; it needs an explicit trigger, minimal permissions and no overlapping runs.
6. The service never produced an answer, so behaviour was not measured; an assertion failure means the answer was observed and was wrong.
7. A result can be reproduced and audited only for a named candidate.
8. Zero would claim a measurement; unknown records honestly that none was made.
9. Infrastructure (service, timeout, capacity); not the prompt or the assertion.
10. Evidence may be insufficient or a critical failure may exist; a RELEASE covers only this candidate, one run, these cases and these limits.
