#!/usr/bin/env python3
"""Verify that every package directory referenced by the CI workflow exists.

The build and test loops name packages by their DIRECTORY under packages/,
not by their npm package name. Those differ for two of them:
  Codeflow_master -> codeflow-ide
  CodeRag         -> @abhinav2203/coderag
so a wrong name fails late, as an ENOENT on package.json.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORKFLOW = ROOT / ".github" / "workflows" / "ci.yml"
PACKAGES = ROOT / "packages"

text = WORKFLOW.read_text()

# Pull the package names out of the `for pkg in \ ... do` loops.
blocks = re.findall(r"for pkg in \\\n((?:[^\n]*\\\n)*[^\n]*)\n\s*do", text)

names: list[str] = []
for block in blocks:
    for line in block.splitlines():
        candidate = line.strip().rstrip("\\").strip()
        if candidate and re.fullmatch(r"[\w.-]+", candidate):
            names.append(candidate)

print(f"package directories referenced by CI: {len(names)}")
missing = []
for name in names:
    ok = (PACKAGES / name).is_dir()
    print(f"  {'OK  ' if ok else 'MISS'} packages/{name}")
    if not ok:
        missing.append(name)

print()
if missing:
    print(f"{len(missing)} referenced directory/directories do not exist: {missing}")
    sys.exit(1)
print("all referenced directories exist")
