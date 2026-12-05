/**
 * POST /api/refactor/detect
 *
 * Body: {@link BlueprintGraph}
 *
 * Returns a {@link RefactorReport} describing all detected drift issues:
 * broken edges, missing edges, and signature drift.
 */
export declare function POST(request: Request): Promise<Response>;
//# sourceMappingURL=refactor-detect.d.ts.map