#!/usr/bin/env python3
"""Align internal @abhinav2203 dependency ranges with the current local versions.

A range that does not satisfy the workspace version makes the installer resolve
that dependency from the registry instead of the workspace — so local edits
silently do not affect the running app. This rewrites every internal range to
`^<current local version>`.

Run with --apply to write; default is a dry run.
"""
import json
import sys
from pathlib import Path

WT = Path("/home/Hermes/codeflow-fix-wt/packages")
SECTIONS = ("dependencies", "peerDependencies", "devDependencies")

# Collect the current version of every internal package.
versions = {}
for pkg_json in WT.glob("*/package.json"):
    data = json.loads(pkg_json.read_text())
    name = data.get("name", "")
    if name.startswith("@abhinav2203"):
        versions[name] = data.get("version", "0.0.0")

apply = "--apply" in sys.argv
changed = []

for pkg_json in sorted(WT.glob("*/package.json")):
    data = json.loads(pkg_json.read_text())
    owner = data.get("name", pkg_json.parent.name)
    dirty = False

    for section in SECTIONS:
        deps = data.get(section)
        if not deps:
            continue
        for dep, rng in list(deps.items()):
            if dep not in versions:
                continue
            want = f"^{versions[dep]}"
            if rng != want:
                print(f"  {owner:34} {section:16} {dep:32} {rng:12} -> {want}")
                deps[dep] = want
                dirty = True
                changed.append(f"{owner} {section} {dep} {rng} -> {want}")

    if dirty and apply:
        pkg_json.write_text(json.dumps(data, indent=2) + "\n")

if not changed:
    print("  (no internal ranges needed changing)")
elif not apply:
    print(f"\n{len(changed)} range(s) would change. Re-run with --apply.")
else:
    print(f"\nUpdated {len(changed)} internal range(s).")
