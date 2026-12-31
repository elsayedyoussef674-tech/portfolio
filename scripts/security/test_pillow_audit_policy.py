"""Unit tests for the narrowly scoped temporary Pillow audit exception."""
from __future__ import annotations

import unittest

from pip_audit_with_pillow_exception import (
    EXPECTED_CVE,
    EXPECTED_GHSA,
    EXPECTED_VERSION,
    evaluate_audit,
)


def dependency(name: str, version: str, vulnerabilities: list[dict]) -> dict:
    return {"name": name, "version": version, "vulns": vulnerabilities}


def advisory() -> dict:
    return {"id": EXPECTED_CVE, "aliases": [EXPECTED_GHSA]}


class PillowAuditPolicyTests(unittest.TestCase):
    def test_exact_pillow_advisory_is_temporarily_allowed(self) -> None:
        payload = {"dependencies": [dependency("pillow", EXPECTED_VERSION, [advisory()])]}
        passed, _ = evaluate_audit(payload, 1)
        self.assertTrue(passed)

    def test_no_vulnerabilities_passes_normally(self) -> None:
        payload = {"dependencies": [dependency("pillow", EXPECTED_VERSION, [])]}
        passed, _ = evaluate_audit(payload, 0)
        self.assertTrue(passed)

    def test_unrelated_advisory_fails(self) -> None:
        payload = {"dependencies": [dependency("pillow", EXPECTED_VERSION, [{"id": "CVE-2099-0001", "aliases": []}])]}
        passed, _ = evaluate_audit(payload, 1)
        self.assertFalse(passed)

    def test_other_package_vulnerability_fails(self) -> None:
        payload = {"dependencies": [dependency("requests", "2.0.0", [advisory()])]}
        passed, _ = evaluate_audit(payload, 1)
        self.assertFalse(passed)

    def test_additional_vulnerability_fails(self) -> None:
        payload = {
            "dependencies": [
                dependency("pillow", EXPECTED_VERSION, [advisory()]),
                dependency("requests", "2.0.0", [{"id": "CVE-2099-0001", "aliases": []}]),
            ]
        }
        passed, _ = evaluate_audit(payload, 1)
        self.assertFalse(passed)

    def test_different_pillow_version_fails(self) -> None:
        payload = {"dependencies": [dependency("pillow", "13.0.1", [advisory()])]}
        passed, _ = evaluate_audit(payload, 1)
        self.assertFalse(passed)

    def test_missing_ghsa_alias_fails(self) -> None:
        payload = {"dependencies": [dependency("pillow", EXPECTED_VERSION, [{"id": EXPECTED_CVE, "aliases": []}])]}
        passed, _ = evaluate_audit(payload, 1)
        self.assertFalse(passed)


if __name__ == "__main__":
    unittest.main()
