#!/usr/bin/env python3
"""Bump package versions so a publish is never a downgrade.

npm refuses to overwrite a published version, and publishing a LOWER version
than what is already on the registry silently rolls consumers back. For each
package this picks max(local, npm_latest) + 1 patch.

Run with --apply to write the changes; default is a dry run.
"""
import json
import subprocess
import sys
from pathlib import Path

WT = Path("/home/Hermes/codeflow-fix-wt")

# npm package name -> directory under packages/
PACKAGES = {
    "codeflow-core": "codeflow-core",
    "codeflow-store": "codeflow-store",
    "codeflow-prd": "codeflow-prd",
    "codeflow-analysis": "codeflow-analysis",
    "codeflow-mcp": "codeflow-mcp",
    "codeflow-execution": "codeflow-execution",
    "codeflow-canvas": "codeflow-canvas",
    "codeflow-agent": "codeflow-agent",
    "coderag": "CodeRag",
}


def parse(v):
    parts = v.split(".")
    return tuple(int(p) for p in parts[:3])


def bump(v):
    major, minor, patch = parse(v)
    return f"{major}.{minor}.{patch + 1}"


def npm_latest(name):
    r = subprocess.run(
        ["npm", "view", f"@abhinav2203/{name}", "version"],
        capture_output=True, text=True, timeout=60,
    )
    out = r.stdout.strip()
    return out if out and r.returncode == 0 else "0.0.0"


apply = "--apply" in sys.argv
changed = []

for name, dirname in PACKAGES.items():
    pkg_path = WT / "packages" / dirname / "package.json"
    data = json.loads(pkg_path.read_text())
    local = data.get("version", "0.0.0")
    published = npm_latest(name)
    target = bump(local if parse(local) > parse(published) else published)

    if local == target:
        print(f"  {name:22} {local:9} (already correct)")
        continue

    print(f"  {name:22} {local:9} -> {target:9}  (npm has {published})")
    if apply:
        data["version"] = target
        pkg_path.write_text(json.dumps(data, indent=2) + "\n")
        changed.append(f"{name}@{target}")

if apply:
    print(f"\nBumped {len(changed)} package(s): {', '.join(changed) if changed else 'none'}")
else:
    print("\nDry run. Re-run with --apply to write.")
