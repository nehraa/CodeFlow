/**
 * POST /api/analysis/smells
 *
 * Body: {@link BlueprintGraph}
 *
 * Returns an architecture smell report including god-node, hub-node,
 * orphan-node, tight-coupling, unstable-dependency, and scattered-responsibility
 * detections along with an overall health score.
 */
export declare function POST(request: Request): Promise<Response>;
//# sourceMappingURL=smells.d.ts.map