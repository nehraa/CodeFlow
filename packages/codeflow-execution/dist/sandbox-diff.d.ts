/**
 * sandbox-diff.ts
 *
 * Compute and track file changes in the workspace post-execution.
 */
export type DiffStatus = "added" | "changed" | "deleted" | "unchanged";
export interface SandboxDiffEntry {
    path: string;
    status: DiffStatus;
    hash?: string;
}
/**
 * Computes the diff between sandbox files and target files.
 * Returns entries sorted alphabetically by path.
 */
export declare const computeSandboxDiff: (sandboxFiles: string[], targetFiles: string[]) => SandboxDiffEntry[];
/**
 * Generates a JSON string manifest from diff entries.
 */
export declare const generateDiffManifest: (entries: SandboxDiffEntry[]) => string;
//# sourceMappingURL=sandbox-diff.d.ts.map