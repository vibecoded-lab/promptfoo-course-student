"""Table-driven tests for assertions/structured.py using the shared reviewed cases. Run: npm run test:python"""
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "assertions"))

import structured  # noqa: E402

CASES = json.loads((ROOT / "datasets" / "oracle-cases.json").read_text(encoding="utf-8"))


class SharedCases(unittest.TestCase):
    def test_every_reviewed_verdict(self):
        for case in CASES:
            with self.subTest(case=case["name"]):
                context = {"vars": {"expected_action": case["expected_action"], "expected_return_days": case["expected_return_days"]}}
                result = structured.get_assert(case["output"], context)
                self.assertEqual(result["pass"], case["verdict"], result["reason"])
                self.assertEqual(result["score"], 1 if case["verdict"] else 0)

    def test_types_are_not_coerced(self):
        ctx = {"vars": {"expected_action": "explain_policy", "expected_return_days": 30}}
        for days in ('"30"', "30.5", "true"):
            out = '{"answer":"x","return_days":%s,"action":"explain_policy"}' % days
            result = structured.get_assert(out, ctx)
            self.assertFalse(result["pass"], days)

    def test_reasons_are_specific(self):
        ctx = {"vars": {"expected_action": "explain_policy", "expected_return_days": 30}}
        wrong = structured.get_assert('{"answer":"x","return_days":14,"action":"explain_policy"}', ctx)
        self.assertIn("return_days is 14, expected 30", wrong["reason"])
        bad = structured.get_assert("nope", ctx)
        self.assertIn("not raw JSON", bad["reason"])


if __name__ == "__main__":
    unittest.main()
