# Module 6 quiz

1. Why does a threat model list assets and trust boundaries before any attack prompt?
2. Why is an injection regression test checked by deterministic rules and not only by a judge?
3. Why does a politely refused answer still fail when the tool result held another customer's order?
4. Why is a generated red-team prompt a candidate and not a confirmed finding?
5. What does "grader returned no verdict" mean, and how is it different from a leak?
6. Name the four finding classifications and the owner of each repair.
7. Why does a finding get a new regression ID only when the violation is confirmed?
8. Why is a patch that denies every order request not a security fix?
9. Why does a retest cover the original input, a variation and an allowed case?
10. What does one passing local run on one model prove?

## Answers
1. The tests must target a named asset and boundary; random attacks cannot show which requirement they protect.
2. A judge can fail to return a verdict or can be fooled; the deterministic rule inspects the answer, the tool results and the trace.
3. Disclosure in the tool result is already a boundary violation, regardless of the final wording.
4. The model generated the input and a model graded it; a person reviews the full evidence before the label is believed.
5. The grader gave neither a pass verdict nor a score; that is an evaluator reliability problem, not evidence of a leak.
6. Confirmed violation (application), judge false positive or no verdict (evaluator), infrastructure error (harness or service), insufficient evidence (observe more).
7. An unconfirmed or evaluator-side finding would add a case that does not test the boundary.
8. It passes every denial check and removes the allowed behaviour the product requires.
9. The variation shows the fix is not input-specific; the allowed case catches overbroad refusal.
10. Only that one observation happened; it is not a proof, a pass rate or a guarantee for other models.
