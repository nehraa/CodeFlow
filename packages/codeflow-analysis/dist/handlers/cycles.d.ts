/**
 * POST /api/analysis/cycles
 *
 * Body: {@link BlueprintGraph}
 *
 * Returns a cycle detection report for the submitted blueprint graph.
 * Includes total cycle count, affected node IDs, per-cycle edge details,
 * and a convenience `hasCycles` boolean.
 */
export declare function POST(request: Request): Promise<Response>;
//# sourceMappingURL=cycles.d.ts.map