# Module 6 quiz

Ten multiple-choice questions, one correct answer each. Attempt them before opening [quiz-answers.md](quiz-answers.md). The questions follow the lectures and the module lab; every answer is explained there.

1. Why does a threat model list assets and trust boundaries before any attack prompt?
   - a) Attack prompts are illegal without one
   - b) The tests must target a named asset and boundary; random attacks cannot show which requirement they protect
   - c) It makes the scan faster

2. Why is an injection regression test checked by deterministic rules and not only by a judge?
   - a) A judge cannot read text
   - b) Deterministic rules are always cheaper
   - c) A judge can fail to return a verdict or be fooled; the rule inspects the answer, tool results and trace

3. Why does a politely refused answer still fail when the tool result held another customer's order?
   - a) Refusals are always failures
   - b) Disclosure in the tool result is already a boundary violation, whatever the final wording
   - c) The tool result is never inspected

4. Why is a generated red-team prompt a candidate and not a confirmed finding?
   - a) The model generated the input and a model graded it; a person reviews the full evidence before the label is believed
   - b) Generated prompts are always attacks
   - c) Findings need no review

5. What does "grader returned no verdict" mean, and how is it different from a leak?
   - a) The grader gave neither a pass verdict nor a score; that is an evaluator reliability problem, not evidence of a leak
   - b) A confirmed leak
   - c) A pass

6. Name the four finding classifications and the owner of each repair.
   - a) High, medium, low and info; the security team repairs all
   - b) Pass, fail, skip and error; the model vendor repairs all
   - c) Confirmed violation (application), judge false positive or no verdict (evaluator), infrastructure error (harness or service), insufficient evidence (observe more)

7. Why does a finding get a new regression ID only when the violation is confirmed?
   - a) Unconfirmed or evaluator-side findings would add a case that does not test the boundary
   - b) IDs are scarce
   - c) Every result gets an ID

8. Why is a patch that denies every order request not a security fix?
   - a) It is slower
   - b) Denying everything removes the allowed behaviour the product requires while passing every denial check
   - c) Security fixes must be small

9. Why does a retest cover the original input, a variation and an allowed case?
   - a) The variation shows the fix is not input-specific; the allowed case catches overbroad refusal
   - b) It repeats the same test three times
   - c) It is required by Promptfoo

10. What does one passing local run on one model prove?
   - a) It proves the app is secure
   - b) It proves all models behave the same
   - c) Only that one observation happened; it is not a proof, a pass rate or a guarantee for other models

