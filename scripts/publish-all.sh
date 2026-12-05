#!/usr/bin/env bash
#
# Publish the CodeFlow packages to npm under the @abhinav2203 scope.
#
# Usage:
#   bash scripts/publish-all.sh              # dry run (default) — shows what would be published
#   bash scripts/publish-all.sh --publish    # actually publish
#
# Prerequisites:
#   npm whoami   # must succeed — auth is NOT configured on this box
#
# Publish order matters: codeflow-core is the root of the dependency graph and
# must be published first, then the packages that depend on it, then the leaf
# packages, then the IDE.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

DRY_RUN=1
[[ "${1:-}" == "--publish" ]] && DRY_RUN=0

# Dependency order — mirrors the graph in README.md and .github/workflows/ci.yml
ORDER=(
  codeflow-core
  codeflow-store
  codeflow-prd
  codeflow-analysis
  codeflow-mcp
  codeflow-execution
  codeflow-dtwin
  codeflow-canvas
  codeflow-evolution
  codeflow-versioning
  codeflow-agent
  CodeRag
)

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "=== DRY RUN — no packages will be published ==="
  echo
fi

# Verify auth up front so we don't half-publish the graph.
if ! npm whoami >/dev/null 2>&1; then
  echo "ERROR: npm is not authenticated."
  echo "  Run: npm login   (or set //registry.npmjs.org/:_authToken in ~/.npmrc)"
  echo
  echo "Packages that WOULD be published:"
  for pkg in "${ORDER[@]}"; do
    printf "  %-24s %s\n" "$pkg" "$(node -p "require('./packages/$pkg/package.json').version" 2>/dev/null || echo '?')"
  done
  exit 1
fi

for pkg in "${ORDER[@]}"; do
  dir="packages/$pkg"
  [[ -d "$dir" ]] || { echo "SKIP $pkg (missing)"; continue; }

  name="$(node -p "require('./$dir/package.json').name")"
  version="$(node -p "require('./$dir/package.json').version")"
  private="$(node -p "require('./$dir/package.json').private === true")"

  if [[ "$private" == "true" ]]; then
    echo "SKIP $name (private)"
    continue
  fi

  # The entry points declared in package.json must exist in the built output.
  echo "--- $name@$version"
  if [[ "$DRY_RUN" -eq 1 ]]; then
    ( cd "$dir" && npm pack --dry-run 2>&1 | grep -E "npm notice (total files|package size|filename)" | sed 's/npm notice /    /' )
    # Fail loudly if the root export is declared but not emitted.
    main="$(node -p "require('./$dir/package.json').main || ''")"
    if [[ -n "$main" && ! -f "$dir/${main#./}" ]]; then
      echo "    WARNING: declared main '$main' is MISSING from the build output"
    fi
  else
    ( cd "$dir" && npm publish )
  fi
done

echo
if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "Dry run complete. Re-run with --publish to publish."
else
  echo "Publish complete."
fi
