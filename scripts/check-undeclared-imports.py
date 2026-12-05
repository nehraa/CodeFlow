#!/usr/bin/env python3
"""Find packages that import a module they do not declare as a dependency.

A package that relies on a hoisted copy of a library works locally and
fails in CI, where the install is isolated. This reports every bare import
in each package's src/ that is not satisfied by that package's own
dependencies, devDependencies or peerDependencies.

Run from the repository root.
"""
import json
import re
from pathlib import Path

WT = Path(__file__).resolve().parent.parent / "packages"

# Node builtins that are always available.
BUILTINS = {
    "assert", "async_hooks", "buffer", "child_process", "cluster", "console",
    "constants", "crypto", "dgram", "diagnostics_channel", "dns", "domain",
    "events", "fs", "http", "http2", "https", "inspector", "module", "net",
    "os", "path", "perf_hooks", "process", "punycode", "querystring",
    "readline", "repl", "stream", "string_decoder", "timers", "tls",
    "trace_events", "tty", "url", "util", "v8", "vm", "wasi",
    "worker_threads", "zlib",
}

# Import forms that carry a module specifier.
IMPORT_PATTERNS = [
    re.compile(r"""^\s*import\s+[^'";]*?\sfrom\s+['"]([^'"]+)['"]""", re.MULTILINE),
    re.compile(r"""^\s*export\s+[^'";]*?\sfrom\s+['"]([^'"]+)['"]""", re.MULTILINE),
    re.compile(r"""^\s*import\s+['"]([^'"]+)['"]""", re.MULTILINE),
    re.compile(r"""\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)"""),
    re.compile(r"""\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)"""),
]

# Path aliases the packages define for themselves; they resolve inside the package.
ALIAS_PREFIXES = ("@/", "@codeflow/")


def bare_module(spec: str) -> str | None:
    """Reduce an import specifier to the package name that must be declared."""
    if spec.startswith((".", "/")) or spec.startswith("node:"):
        return None
    if spec.startswith(ALIAS_PREFIXES):
        return None
    parts = spec.split("/")
    return "/".join(parts[:2]) if spec.startswith("@") else parts[0]


def main() -> int:
    issues: list[tuple[str, str]] = []

    for pkg_dir in sorted(WT.iterdir()):
        pkg_json = pkg_dir / "package.json"
        if not pkg_json.exists():
            continue
        pkg = json.loads(pkg_json.read_text())
        name = pkg.get("name", pkg_dir.name)

        declared: set[str] = set()
        for section in ("dependencies", "devDependencies", "peerDependencies"):
            declared |= set((pkg.get(section) or {}).keys())

        src = pkg_dir / "src"
        if not src.exists():
            continue

        imports: set[str] = set()
        for f in sorted(src.rglob("*.ts")):
            if f.name.endswith(".d.ts"):
                continue
            try:
                text = f.read_text(errors="ignore")
            except OSError:
                continue
            # Strip comments: doc comments routinely mention package names,
            # which the import patterns would otherwise match.
            text = re.sub(r"/\*.*?\*/", "", text, flags=re.DOTALL)
            text = re.sub(r"(?m)//.*$", "", text)
            for pattern in IMPORT_PATTERNS:
                for m in pattern.finditer(text):
                    mod = bare_module(m.group(1))
                    if mod and mod not in BUILTINS:
                        imports.add(mod)

        for mod in sorted(imports):
            if mod not in declared:
                issues.append((name, mod))

    print(f"{'package':30} {'undeclared module':28}")
    print("-" * 60)
    for pkg_name, mod in issues:
        print(f"{pkg_name:30} {mod:28}")

    print()
    print(f"{len(issues)} undeclared import(s)")
    return 1 if issues else 0


if __name__ == "__main__":
    raise SystemExit(main())
