"""Run pip-audit with one narrowly scoped, temporary Pillow advisory exception.

The exception is valid only for pillow==13.0.0 and the exact advisory pair
CVE-2026-137940 / GHSA-rr9w-vmjp-9cg9. All other findings fail CI.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
REQUIREMENTS = ROOT / "backend" / "requirements.txt"
EXPECTED_PACKAGE = "pillow"
EXPECTED_VERSION = "13.0.0"
EXPECTED_CVE = "CVE-2026-137940"
EXPECTED_GHSA = "GHSA-rr9w-vmjp-9cg9"


def evaluate_audit(payload: dict[str, Any], returncode: int) -> tuple[bool, str]:
    dependencies = payload.get("dependencies")
    if not isinstance(dependencies, list):
        return False, "pip-audit output has no valid dependencies list."

    findings: list[tuple[str, str, set[str]]] = []
    pillow_versions: list[str] = []

    for dependency in dependencies:
        if not isinstance(dependency, dict):
            return False, "pip-audit returned an invalid dependency entry."
        name = str(dependency.get("name", "")).lower()
        version = str(dependency.get("version", ""))
        if name == EXPECTED_PACKAGE:
            pillow_versions.append(version)

        vulnerabilities = dependency.get("vulns", [])
        if not isinstance(vulnerabilities, list):
            return False, f"Invalid vulnerability list for {name or 'unknown package'}."
        for vulnerability in vulnerabilities:
            if not isinstance(vulnerability, dict):
                return False, "pip-audit returned an invalid vulnerability entry."
            identifiers = {str(vulnerability.get("id", "")).upper()}
            aliases = vulnerability.get("aliases", [])
            if isinstance(aliases, list):
                identifiers.update(str(alias).upper() for alias in aliases)
            findings.append((name, version, identifiers))

    if returncode == 0 and not findings:
        return True, "pip-audit passed: no known vulnerabilities."
    if returncode == 0 and findings:
        return False, "pip-audit reported findings but exited successfully; refusing to trust inconsistent output."

    if len(pillow_versions) != 1 or pillow_versions[0] != EXPECTED_VERSION:
        return False, (
            "Python dependency audit failed. The temporary Pillow exception only "
            f"applies to {EXPECTED_PACKAGE}=={EXPECTED_VERSION}; found versions: {pillow_versions}."
        )

    if len(findings) != 1:
        return False, f"Python dependency audit found {len(findings)} vulnerabilities; only one exact advisory is temporarily excepted."

    package, version, identifiers = findings[0]
    if (
        package == EXPECTED_PACKAGE
        and version == EXPECTED_VERSION
        and EXPECTED_CVE in identifiers
        and EXPECTED_GHSA.upper() in identifiers
    ):
        return True, (
            "Temporary exception applied only to pillow==13.0.0 "
            f"({EXPECTED_CVE} / {EXPECTED_GHSA}). No other vulnerability was reported."
        )

    return False, (
        "Python dependency audit failed: the finding does not exactly match the "
        "temporary Pillow exception. "
        f"Reported package={package}, version={version}, identifiers={sorted(identifiers)}."
    )


def main() -> int:
    command = [
        sys.executable,
        "-m",
        "pip_audit",
        "-r",
        str(REQUIREMENTS),
        "--format=json",
    ]
    result = subprocess.run(command, capture_output=True, text=True, cwd=ROOT)
    try:
        payload = json.loads(result.stdout)
    except json.JSONDecodeError:
        print("pip-audit did not return valid JSON.", file=sys.stderr)
        if result.stdout:
            print(result.stdout, file=sys.stderr)
        if result.stderr:
            print(result.stderr, file=sys.stderr)
        return result.returncode or 1

    passed, message = evaluate_audit(payload, result.returncode)
    stream = sys.stdout if passed else sys.stderr
    print(message, file=stream)
    if not passed:
        if result.stderr:
            print(result.stderr, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
