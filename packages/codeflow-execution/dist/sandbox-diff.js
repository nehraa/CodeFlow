/**
 * sandbox-diff.ts
 *
 * Compute and track file changes in the workspace post-execution.
 */
// ── Core computation ─────────────────────────────────────────────────────────
/**
 * Computes the diff between sandbox files and target files.
 * Returns entries sorted alphabetically by path.
 */
export const computeSandboxDiff = (sandboxFiles, targetFiles) => {
    const sandboxSet = new Set(sandboxFiles);
    const targetSet = new Set(targetFiles);
    const allPaths = new Set([...sandboxSet, ...targetSet]);
    const entries = [];
    for (const path of allPaths) {
        const inSandbox = sandboxSet.has(path);
        const inTarget = targetSet.has(path);
        let status;
        if (inTarget && !inSandbox) {
            status = "added"; // in target but not in sandbox
        }
        else if (!inTarget && inSandbox) {
            status = "deleted"; // in sandbox but not in target
        }
        else if (inSandbox && inTarget) {
            status = "unchanged";
        }
        else {
            status = "unchanged";
        }
        entries.push({ path, status });
    }
    return entries.sort((a, b) => a.path.localeCompare(b.path));
};
// ── Manifest generation ──────────────────────────────────────────────────────
/**
 * Generates a JSON string manifest from diff entries.
 */
export const generateDiffManifest = (entries) => {
    return JSON.stringify(entries);
};
