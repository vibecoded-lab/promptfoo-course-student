# Solution 2.5 (example criteria)

A good report:
- links baseline, candidate and repaired report files and names the prompt revision (text hash) of each;
- quotes the baseline and candidate answer for one changed case ID;
- lists changed dimensions from `compare:runs` and names a plausible alternative, for example "an unrelated rule in the same prompt shifted a small model's behaviour" or "run-to-run variation on a borderline case";
- proposes a smallest isolating rerun, for example "repeat only this case 5 times with `--no-cache` on both prompt versions";
- states a conclusion limited to the evidence: "behaviour changed after this edit in one run", not "the edit broke the application".
