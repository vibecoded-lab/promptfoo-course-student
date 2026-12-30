# Solution notes: Lecture 2.4 providers add-on

- U+202F is a narrow no-break space (code point 0x202F). Models sometimes emit it between a number and a unit. The words and the number are correct, so the business meaning is right; only the byte sequence differs. The fix belongs in a documented normalization (`options.transform`), not in a weaker assertion.
- Loosening to `icontains: days` would also accept "14 days" and "60 days": it stops testing the requirement.
- A rejection case, for example: question "Is the 14-day return window still valid?" with `icontains: 30 days` and `not-icontains: "14 days is"`; adapt wording to the provider output you observe. Keep assertions that test the requirement (30 days), and check the response before deciding.
- Five cases give three provider scores that differ by one case each. One case is 20 percentage points. Provider order from this run does not generalize; it needs a larger, held-out dataset and repeats.
- An empty answer is detected with a named assertion (`output.trim().length > 0`) so the failure reason says what happened. The cause of the empty answer here was an exhausted output budget; check `completion` token usage and the provider's reasoning behaviour before blaming the model.
