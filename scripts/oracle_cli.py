"""Print the verdict of the Python oracle for every shared case as JSON. Usage: python scripts/oracle_cli.py [assertion_file]"""
import importlib.util
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
target = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "assertions" / "structured.py"
spec = importlib.util.spec_from_file_location("oracle_under_test", target)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

cases = json.loads((root / "datasets" / "oracle-cases.json").read_text(encoding="utf-8"))
out = []
for case in cases:
    context = {"vars": {"expected_action": case["expected_action"], "expected_return_days": case["expected_return_days"]}}
    try:
        result = module.get_assert(case["output"], context)
        out.append({"name": case["name"], "pass": bool(result["pass"]), "reason": result["reason"]})
    except Exception as error:  # an uncaught exception is a defect, reported as an error verdict
        out.append({"name": case["name"], "pass": None, "reason": f"EXCEPTION {type(error).__name__}: {error}"})
print(json.dumps(out))
