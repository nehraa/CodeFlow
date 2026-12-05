/**
 * POST /api/conflicts
 *
 * Body: { graph: BlueprintGraph, repoPath: string }
 *
 * Compares a blueprint graph against a live TypeScript repository,
 * detecting signature mismatches, summary mismatches, missing-in-repo
 * nodes, and missing-in-blueprint symbols.
 */
export declare function POST(request: Request): Promise<Response>;
//# sourceMappingURL=conflicts.d.ts.map