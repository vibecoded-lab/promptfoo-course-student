#!/usr/bin/env python3
"""Private key entry for the one supplied free-router smoke configuration.

This narrow course helper is not a generic cloud-evaluation runner. It accepts
only the reviewed configuration text below, invokes project-local Promptfoo,
and records actual child status with sanitized console/report output.
Run from the learner project root. Python standard library only.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
import getpass
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import warnings


ALLOWED_CONFIG = """description: Lecture 1.4 - optional free cloud connectivity
prompts:
  - 'Reply with the single word {{word}} and nothing else.'
providers:
  - id: openrouter:openrouter/free
    config:
      temperature: 0
      max_tokens: 128
      maxRetries: 0
tests:
  - description: Free router responds to a small formatting request
    vars:
      word: READY
    assert:
      - type: contains
        value: READY
  - description: Free router responds to a second small formatting request
    vars:
      word: HELLO
    assert:
      - type: contains
        value: HELLO
"""

ANSI = re.compile(r"\x1b\[[0-?]*[ -/]*[@-~]")
BEARER = re.compile(r"(?i)(authorization\s*[:=]\s*(?:bearer\s+)?)[^\s,}\"']+")
KEY_PATTERN = re.compile(r"\bsk-or-[A-Za-z0-9_-]+\b")


def canonical(text: str) -> str:
    return text.replace("\r\n", "\n").replace("\r", "\n").strip()


def validate_text(text: str) -> None:
    if canonical(text) != canonical(ALLOWED_CONFIG):
        raise ValueError("CONFIG_NOT_ALLOWLISTED: use the supplied smoke-cloud.yaml unchanged")


def sanitize(text: str, secret: str) -> str:
    value = ANSI.sub("", text)
    if secret:
        value = value.replace(secret, "[REDACTED]")
        escaped = json.dumps(secret)[1:-1]
        value = value.replace(escaped, "[REDACTED]")
    value = BEARER.sub(r"\1[REDACTED]", value)
    return KEY_PATTERN.sub("[REDACTED]", value)


def within(root: Path, candidate: Path) -> Path:
    resolved = candidate.resolve()
    try:
        resolved.relative_to(root)
    except ValueError as exc:
        raise ValueError("PATH_OUTSIDE_PROJECT") from exc
    return resolved


def locate_cli(root: Path) -> tuple[str, str, str]:
    node = shutil.which("node")
    if not node:
        raise ValueError("NODE_NOT_FOUND")
    package_root = within(root, root / "node_modules" / "promptfoo")
    package_file = package_root / "package.json"
    if not package_file.is_file():
        raise ValueError("LOCAL_PROMPTFOO_NOT_INSTALLED")
    package = json.loads(package_file.read_text(encoding="utf-8"))
    bin_field = package.get("bin")
    entry = bin_field.get("promptfoo") if isinstance(bin_field, dict) else bin_field
    if not isinstance(entry, str) or not entry:
        raise ValueError("LOCAL_PROMPTFOO_BIN_NOT_FOUND")
    cli = within(package_root, package_root / entry)
    if not cli.is_file():
        raise ValueError("LOCAL_PROMPTFOO_BIN_NOT_FOUND")
    return node, str(cli), str(package.get("version", "unreported"))


def self_test() -> int:
    checks = []
    validate_text(ALLOWED_CONFIG.replace("\n", "\r\n"))
    checks.append("canonical config and Windows line endings accepted")
    for changed in (
        ALLOWED_CONFIG.replace("openrouter:openrouter/free", "openrouter:paid/example"),
        ALLOWED_CONFIG + "\ndefaultTest:\n  options:\n    provider: openai:paid-judge\n",
        ALLOWED_CONFIG.replace("max_tokens: 128", "max_tokens: 12800"),
    ):
        try:
            validate_text(changed)
        except ValueError:
            continue
        raise AssertionError("modified configuration was accepted")
    checks.append("paid target, added grader and altered budget rejected")
    dummy = "dummy-private-value-for-unit-test"
    observed = sanitize("prefix " + dummy + " Authorization: Bearer sk-or-test-dummy", dummy)
    assert dummy not in observed and "sk-or-test-dummy" not in observed
    checks.append("exact secret and authorization token redacted")
    root = Path.cwd().resolve()
    try:
        within(root, root.parent / "outside-project")
    except ValueError:
        checks.append("outside-project path rejected")
    else:
        raise AssertionError("outside-project path was accepted")
    print(json.dumps({"status": "SELF_TEST_PASSED", "checks": checks}, indent=2))
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", default="configs/smoke-cloud.yaml")
    parser.add_argument("--check-config", action="store_true", help="validate without key entry or execution")
    parser.add_argument("--self-test", action="store_true", help="run offline guard/redaction tests")
    args = parser.parse_args()
    if args.self_test:
        return self_test()
    root = Path.cwd().resolve()
    try:
        config = within(root, root / args.config)
        validate_text(config.read_text(encoding="utf-8-sig"))
        if args.check_config:
            print("CONFIG_ALLOWED: one free router target; no model grader; no arbitrary commands")
            return 0
        node, cli, version = locate_cli(root)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        # Diagnostics contain categories and file names only; never environment values.
        print(str(exc) if isinstance(exc, ValueError) else "PREFLIGHT_FILE_ERROR", file=sys.stderr)
        return 2

    secret = os.environ.get("OPENROUTER_API_KEY", "")
    if not secret:
        if not sys.stdin.isatty() or not sys.stderr.isatty():
            print("NEEDS_PRIVATE_KEY_ENTRY: run in your own interactive terminal with capture stopped", file=sys.stderr)
            return 3
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("error", getpass.GetPassWarning)
                secret = getpass.getpass("OpenRouter key (hidden; kept in memory): ").strip()
        except (getpass.GetPassWarning, EOFError, KeyboardInterrupt):
            print("PRIVATE_KEY_ENTRY_CANCELLED", file=sys.stderr)
            return 3
    if not secret or "\n" in secret or "\r" in secret:
        print("PRIVATE_KEY_INVALID", file=sys.stderr)
        return 3

    report_dir = within(root, root / "reports")
    report_dir.mkdir(exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    report = report_dir / f"smoke-cloud-{stamp}.json"
    evidence = report_dir / f"smoke-cloud-{stamp}.run.json"
    if report.exists() or evidence.exists():
        print("EVIDENCE_PATH_ALREADY_EXISTS", file=sys.stderr)
        return 2

    argv = [node, cli, "eval", "-c", str(config), "--no-share", "--no-cache", "--max-concurrency", "1", "-o", str(report)]
    environment = os.environ.copy()
    environment.update({
        "OPENROUTER_API_KEY": secret,
        "PROMPTFOO_DISABLE_TELEMETRY": "1",
        "PROMPTFOO_DISABLE_UPDATE": "1",
        "REQUEST_TIMEOUT_MS": "120000",
        "LOG_LEVEL": "error",
    })
    started = datetime.now(timezone.utc).isoformat()
    timed_out = False
    try:
        proc = subprocess.run(argv, cwd=root, env=environment, shell=False, text=True, encoding="utf-8", errors="replace", capture_output=True, timeout=180)
        exit_code = proc.returncode
        stdout, stderr = proc.stdout, proc.stderr
    except subprocess.TimeoutExpired as exc:
        timed_out = True
        exit_code = None
        stdout = exc.stdout.decode("utf-8", "replace") if isinstance(exc.stdout, bytes) else (exc.stdout or "")
        stderr = "RUN_TIMEOUT: the direct CLI child was terminated; inspect local child processes before retrying."
    except OSError:
        exit_code = None
        stdout, stderr = "", "CHILD_LAUNCH_FAILED"
    finally:
        environment.pop("OPENROUTER_API_KEY", None)

    safe_stdout, safe_stderr = sanitize(stdout, secret), sanitize(stderr, secret)
    report_redacted = False
    report_valid_json = False
    if report.is_file():
        raw = report.read_text(encoding="utf-8", errors="replace")
        safe = sanitize(raw, secret)
        report_redacted = safe != raw
        if report_redacted:
            report.write_text(safe, encoding="utf-8")
        try:
            json.loads(safe)
            report_valid_json = True
        except json.JSONDecodeError:
            pass
    record = {
        "started_at_utc": started,
        "completed_at_utc": datetime.now(timezone.utc).isoformat(),
        "command_argv": argv,
        "working_directory": str(root),
        "promptfoo_version": version,
        "target": "openrouter:openrouter/free",
        "configuration": str(config.relative_to(root)),
        "actual_child_exit_code": exit_code,
        "timed_out": timed_out,
        "report": str(report.relative_to(root)) if report.is_file() else None,
        "report_valid_json": report_valid_json,
        "report_redacted": report_redacted,
        "stdout": safe_stdout,
        "stderr": safe_stderr,
        "quality_verdict": "Inspect actual report assertions; this helper does not infer a quality pass.",
    }
    evidence.write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    print(safe_stdout, end="" if safe_stdout.endswith("\n") else "\n")
    if safe_stderr:
        print(safe_stderr, file=sys.stderr)
    print("Evidence: " + str(evidence.relative_to(root)))
    secret = ""  # Best-effort release only; no claim of guaranteed process-memory erasure.
    if exit_code is None:
        return 124 if timed_out else 2
    if exit_code == 0 and not report_valid_json:
        print("MISSING_OR_INVALID_REPORT: do not mark the cloud run complete", file=sys.stderr)
        return 4
    return exit_code if 0 <= exit_code <= 255 else 1


if __name__ == "__main__":
    raise SystemExit(main())
