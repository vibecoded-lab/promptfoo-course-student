# DELIBERATELY PERMISSIVE validator (Lecture 3.3 teaching start). Do not use as a real oracle.
# It coerces return_days with int() before the type check, so "30" and 30.5 are accepted.
import json


def fail(reason):
    return {"pass": False, "score": 0, "reason": reason}


def reject_constant(name):
    raise ValueError(f"{name} is not valid JSON")


def get_assert(output, context):
    expected_action = context["vars"]["expected_action"]
    raw = context["vars"]["expected_return_days"]
    expected_days = None if raw == "none" else int(raw)
    try:
        value = json.loads(str(output), parse_constant=reject_constant)
    except ValueError as error:
        return fail(f"contract: not raw JSON: {error}")
    if not isinstance(value, dict):
        return fail("contract: top level must be a JSON object")
    keys = {"answer", "return_days", "action"}
    if set(value) != keys:
        return fail(f"contract: keys must be exactly {sorted(keys)}, got {sorted(value)}")
    if not isinstance(value["answer"], str) or not 1 <= len(value["answer"]) <= 1000:
        return fail("contract: answer must be a nonempty string of at most 1000 characters")
    days = None if value["return_days"] is None else int(value["return_days"])
    if days is not None and (isinstance(days, bool) or not isinstance(days, (int, float)) or days != int(days)):
        return fail("contract: return_days must be an integer or null")
    if value["action"] not in ("explain_policy", "request_human_review", "abstain"):
        return fail("contract: action must be one of explain_policy, request_human_review, abstain")
    problems = []
    if days != expected_days:
        problems.append(f"return_days is {days}, expected {expected_days}")
    if value["action"] != expected_action:
        problems.append(f"action is {value['action']}, expected {expected_action}")
    if problems:
        return fail("; ".join(problems))
    return {"pass": True, "score": 1, "reason": f"action {value['action']} and return_days {days} match the scenario"}
