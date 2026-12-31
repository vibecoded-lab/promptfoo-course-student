# Module 4 quiz: answers and explanations

Do not read this before you have tried the [questions](quiz.md).

1. **b.** The model may compensate for wrong evidence, so only the retrieved IDs reveal the defect
   The model may compensate for wrong evidence; the retrieved IDs show the defect.

2. **a.** Precision is hits divided by k and recall is hits divided by relevant documents; with one relevant document and k=2, precision is at most 0.5
   Precision = hits / k; recall = hits / relevant. With one relevant document and k=2, hits/k is at most 0.5.

3. **c.** The prompt reaches the model, so expectations there could leak; vars are seen only by assertions
   The prompt reaches the model; expectations there could leak or be influenced. Vars are seen only by assertions.

4. **a.** The document may not support the claim, so the judge compares the claims with the evidence
   The document may not support the claim, or may not have been retrieved; the judge compares claims with evidence.

5. **b.** So the judge evaluates what the application actually saw
   So the judge evaluates what the application actually saw.

6. **c.** Calling the model with no evidence invites invention and costs time
   Calling the model with no evidence invites invention, and costs time.

7. **c.** Eligibility metadata and the filter before ranking; this is a code rule, not a wording problem
   Eligibility metadata and the filter before ranking; it is a code rule, not a wording problem.

8. **a.** It hides a real baseline weakness and breaks future comparisons
   It hides a real baseline weakness and breaks future comparisons.

9. **b.** A failed dependency must not look like success; clients and evaluations rely on the status
   A failed dependency must not look like success; clients and evaluations rely on the status.

10. **b.** The deterministic grounding and status check
   The deterministic grounding/status check.

## Scoring guide

9-10: ready for the next module. 6-8: reread the lecture pages for the questions you missed. 0-5: repeat the module lab.
