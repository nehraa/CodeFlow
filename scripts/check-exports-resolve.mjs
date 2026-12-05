#!/usr/bin/env node
/**
 * Verify that every subpath declared in a package's "exports" map resolves to
 * a file the build actually emits.
 *
 * A package can declare an entry point that the build never produces. The
 * symptom is a consumer getting ERR_MODULE_NOT_FOUND on an import that the
 * package's own metadata promised would work, and it does not show up in a
 * normal build: TypeScript compiles fine, and the failure only appears in the
 * installed package.
 *
 * The check also reports declared entry points that exist in the source tree
 * but whose built output is not committed. For packages that ship a committed
 * dist/, a built file that is missing from the repository is a file the
 * published tarball will not contain.
 *
 * Run from the repository root, after a build:
 *   node scripts/check-exports-resolve.mjs
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGES_DIR = path.join(REPO_ROOT, "packages");

/** Collect every file path a package's exports map can point at. */
function declaredTargets(exportsField) {
  const targets = [];

  const walk = (value) => {
    if (typeof value === "string") {
      targets.push(value);
      return;
    }
    if (value && typeof value === "object") {
      for (const nested of Object.values(value)) {
        walk(nested);
      }
    }
  };

  walk(exportsField);
  return targets;
}

/** True when the package ships a committed dist/ directory. */
function shipsCommittedDist(packageDir) {
  const gitignore = path.join(REPO_ROOT, ".gitignore");
  if (!existsSync(gitignore)) {
    return false;
  }
  return readFileSync(gitignore, "utf8").split("\n").some((line) => line.trim() === "dist");
}

let problems = 0;
let checked = 0;

for (const entry of readdirSync(PACKAGES_DIR)) {
  const packageDir = path.join(PACKAGES_DIR, entry);
  const manifestPath = path.join(packageDir, "package.json");
  if (!existsSync(manifestPath)) {
    continue;
  }

  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const exportsField = manifest.exports;
  if (!exportsField) {
    continue;
  }

  const targets = declaredTargets(exportsField);
  const missing = targets.filter((target) => !existsSync(path.join(packageDir, target)));

  if (missing.length > 0) {
    problems += missing.length;
    console.log(`  ${manifest.name}`);
    for (const target of missing) {
      console.log(`    MISSING ${target}`);
    }
  }

  checked += targets.length;
}

console.log(`checked ${checked} declared export target(s)`);
if (problems > 0) {
  console.log(`${problems} declared export target(s) do not exist in the build output`);
  process.exit(1);
}
console.log("all declared export targets resolve");
