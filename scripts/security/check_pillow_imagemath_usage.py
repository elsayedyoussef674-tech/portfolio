"""Fail if backend application code starts using Pillow's vulnerable ImageMath path."""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"
FORBIDDEN = re.compile(
    r"\bImageMath\b|\blambda_eval\b|\bunsafe_eval\b|_imagingmath",
    re.IGNORECASE,
)


def main() -> int:
    violations: list[str] = []
    for path in BACKEND.rglob("*.py"):
        if any(part in {".venv", "venv", "__pycache__"} for part in path.parts):
            continue
        try:
            lines = path.read_text(encoding="utf-8").splitlines()
        except (OSError, UnicodeError) as error:
            print(f"Could not inspect {path.relative_to(ROOT)}: {error}", file=sys.stderr)
            return 1
        for line_number, line in enumerate(lines, start=1):
            if FORBIDDEN.search(line):
                violations.append(f"{path.relative_to(ROOT)}:{line_number}: {line.strip()}")

    if violations:
        print("Blocked: backend code references Pillow's vulnerable ImageMath path:", file=sys.stderr)
        print("\n".join(violations), file=sys.stderr)
        return 1

    print("Pillow ImageMath guard passed: no forbidden references found in backend Python files.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
