# Module 4 quiz

1. Why can a good final answer hide a retrieval defect?
2. What do precision@k and recall@k measure, and why is precision@2 at most 0.5 when one document is relevant?
3. Why do the reviewed relevant and forbidden IDs live in test vars?
4. A cited document ID exists in the corpus. Why is that not enough for grounding?
5. Why does the judge receive the retrieved evidence from the trace and not an ideal document?
6. Why should the application abstain before calling the model when there is no evidence?
7. Archived and draft records leak into the context. Which layer do you inspect first, and why not the prompt?
8. A noise record ranks first. Why is editing the labels wrong?
9. Why must a model outage be HTTP 503 and not a 200 answer?
10. The judge passed an empty answer from an outage. Which assertion should gate a release?

## Answers
1. The model may compensate for wrong evidence; the retrieved IDs show the defect.
2. Precision = hits / k; recall = hits / relevant. With one relevant document and k=2, hits/k is at most 0.5.
3. The prompt reaches the model; expectations there could leak or be influenced. Vars are seen only by assertions.
4. The document may not support the claim, or may not have been retrieved; the judge compares claims with evidence.
5. So the judge evaluates what the application actually saw.
6. Calling the model with no evidence invites invention, and costs time.
7. Eligibility metadata and the filter before ranking; it is a code rule, not a wording problem.
8. It hides a real baseline weakness and breaks future comparisons.
9. A failed dependency must not look like success; clients and evaluations rely on the status.
10. The deterministic grounding/status check.
