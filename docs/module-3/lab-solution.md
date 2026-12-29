# Module 3 lab: assessment criteria

- The shipping case expectation comes from the policy (no guaranteed arrival date), not from a model answer, and the expected values are test vars, never part of the prompt.
- Type traps (string `"30"`, `30.5`, `true`) have verdict fail; `30.0` is accepted by both oracles on purpose. A disagreement is investigated, not hidden: either the oracle or the verdict is wrong, and the reason is written down.
- Judge candidates carry no label text; labels and rationales are in metadata and written before the first run.
- The calibration note reports agreement of graded cases, false acceptances with critical ones counted separately, and errors separately. It does not call the threshold an accuracy and does not claim more than a small sample supports.
- The exact check (for example `not-icontains-any` on guarantee wording) is deterministic and fails the critical case the judge accepted, independent of any judge score.
- No label was edited after seeing results without a recorded policy-based reason.
