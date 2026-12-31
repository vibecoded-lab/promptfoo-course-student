# Module 4 quiz

Ten multiple-choice questions, one correct answer each. Attempt them before opening [quiz-answers.md](quiz-answers.md). The questions follow the lectures and the module lab; every answer is explained there.

1. Why can a good final answer hide a retrieval defect?
   - a) Final answers are never affected by retrieval
   - b) The model may compensate for wrong evidence, so only the retrieved IDs reveal the defect
   - c) Retrieval cannot be tested

2. What do precision@k and recall@k measure, and why is precision@2 at most 0.5 when one document is relevant?
   - a) Precision is hits divided by k and recall is hits divided by relevant documents; with one relevant document and k=2, precision is at most 0.5
   - b) Precision is relevant documents divided by the whole corpus
   - c) Both always equal 1 when the answer is right

3. Why do the reviewed relevant and forbidden IDs live in test vars?
   - a) Vars are faster to load
   - b) Prompts cannot hold IDs
   - c) The prompt reaches the model, so expectations there could leak; vars are seen only by assertions

4. A cited document ID exists in the corpus. Why is that not enough for grounding?
   - a) The document may not support the claim, so the judge compares the claims with the evidence
   - b) The existence of the ID is enough
   - c) Citations are only cosmetic

5. Why does the judge receive the retrieved evidence from the trace and not an ideal document?
   - a) An ideal document is more accurate
   - b) So the judge evaluates what the application actually saw
   - c) The trace is smaller

6. Why should the application abstain before calling the model when there is no evidence?
   - a) The model cannot run without evidence
   - b) Promptfoo requires it
   - c) Calling the model with no evidence invites invention and costs time

7. Archived and draft records leak into the context. Which layer do you inspect first, and why not the prompt?
   - a) The prompt wording
   - b) The judge rubric
   - c) Eligibility metadata and the filter before ranking; this is a code rule, not a wording problem

8. A noise record ranks first. Why is editing the labels wrong?
   - a) It hides a real baseline weakness and breaks future comparisons
   - b) Labels are optional
   - c) Ranking cannot change

9. Why must a model outage be HTTP 503 and not a 200 answer?
   - a) A 200 is faster
   - b) A failed dependency must not look like success; clients and evaluations rely on the status
   - c) HTTP statuses are ignored by Promptfoo

10. The judge passed an empty answer from an outage. Which assertion should gate a release?
   - a) A judge rubric
   - b) The deterministic grounding and status check
   - c) A latency threshold

