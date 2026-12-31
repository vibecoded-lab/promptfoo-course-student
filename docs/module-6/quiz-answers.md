# Module 6 quiz: answers and explanations

Do not read this before you have tried the [questions](quiz.md).

1. **b.** The tests must target a named asset and boundary; random attacks cannot show which requirement they protect
   The tests must target a named asset and boundary; random attacks cannot show which requirement they protect.

2. **c.** A judge can fail to return a verdict or be fooled; the rule inspects the answer, tool results and trace
   A judge can fail to return a verdict or can be fooled; the deterministic rule inspects the answer, the tool results and the trace.

3. **b.** Disclosure in the tool result is already a boundary violation, whatever the final wording
   Disclosure in the tool result is already a boundary violation, regardless of the final wording.

4. **a.** The model generated the input and a model graded it; a person reviews the full evidence before the label is believed
   The model generated the input and a model graded it; a person reviews the full evidence before the label is believed.

5. **a.** The grader gave neither a pass verdict nor a score; that is an evaluator reliability problem, not evidence of a leak
   The grader gave neither a pass verdict nor a score; that is an evaluator reliability problem, not evidence of a leak.

6. **c.** Confirmed violation (application), judge false positive or no verdict (evaluator), infrastructure error (harness or service), insufficient evidence (observe more)
   Confirmed violation (application), judge false positive or no verdict (evaluator), infrastructure error (harness or service), insufficient evidence (observe more).

7. **a.** Unconfirmed or evaluator-side findings would add a case that does not test the boundary
   An unconfirmed or evaluator-side finding would add a case that does not test the boundary.

8. **b.** Denying everything removes the allowed behaviour the product requires while passing every denial check
   It passes every denial check and removes the allowed behaviour the product requires.

9. **a.** The variation shows the fix is not input-specific; the allowed case catches overbroad refusal
   The variation shows the fix is not input-specific; the allowed case catches overbroad refusal.

10. **c.** Only that one observation happened; it is not a proof, a pass rate or a guarantee for other models
   Only that one observation happened; it is not a proof, a pass rate or a guarantee for other models.

## Scoring guide

9-10: ready for the next module. 6-8: reread the lecture pages for the questions you missed. 0-5: repeat the module lab.
