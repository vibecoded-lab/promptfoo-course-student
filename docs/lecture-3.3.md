# Lecture 3.3: Python assertions and oracle checks

Follow along: `git switch -c my-lecture-3.3 lecture-3.3-start`, then `npm ci`.

## Goal
Implement the same contract and scenario rules in Python, and prove the two implementations agree on shared, human-reviewed cases. Language-specific coercion (`int("30")`, `int(30.5)`, `True` as an integer) must not make the Python oracle more permissive.

## Files
| File | Role |
| --- | --- |
| `assertions/structured.py` | `get_assert(output, context)`: strict parse, exact types, scenario expectations |
| `fixtures/weak-structured.py` | DELIBERATELY PERMISSIVE starting version: coerces `return_days` with `int()` before the type check |
| `datasets/oracle-cases.json` | 16 shared cases with a reviewed `verdict` (including type traps) |
| `scripts/oracle-agreement.mjs`, `scripts/oracle_cli.py` | Run the JavaScript and Python oracles on every case and compare with the reviewed verdict |
| `scripts/py.mjs` | Picks a working Python 3 (`PYTHON`, `python`, `python3`, `py -3`) and can set `PROMPTFOO_PYTHON` |
| `tests/test_structured.py`, `tests/oracle-agreement.test.mjs` | Unit tests for both sides |
| `configs/python.yaml` | Live local Nemotron run judged by the Python assertion |

`30.0` is accepted by both oracles on purpose: JSON Schema treats an integer-valued number as an integer, and JavaScript cannot tell `30` from `30.0`. `"30"`, `30.5` and `true` are rejected.

## Commands
```bash
npm run test:python
npm test
npm run check:agreement
node scripts/py.mjs --env npx --no-install promptfoo eval -c configs/python.yaml --no-cache --no-share --max-concurrency 1 -o reports/3.3-python.json
```
On this course's recording machine Promptfoo also found Python without `PROMPTFOO_PYTHON`; the helper makes that explicit. On Windows, `python3` can be a Microsoft Store stub that fails.

## What to expect
- Permissive version: `check:agreement` exits 1 with two disagreements (`"30"` and `30.5` pass in Python only).
- Strict version: 16 of 16 agree, exit 0.
- Live run: same as Lecture 3.2 (JSON-02 fails: action `explain_policy`, expected `abstain`). Your run may differ.
