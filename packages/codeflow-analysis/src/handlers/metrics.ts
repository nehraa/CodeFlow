// Native Response.json() keeps this package framework-agnostic:
// no `next` peer dependency is required to build or run these handlers.

import { computeGraphMetrics } from "../metrics.js";
import { blueprintGraphSchema } from "@abhinav2203/codeflow-core/schema";

/**
 * POST /api/analysis/metrics
 *
 * Body: {@link BlueprintGraph}
 *
 * Returns structural graph metrics: node/edge counts, degree statistics,
 * density, connected components, and contract-level averages.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const payload = blueprintGraphSchema.parse(await request.json());
    const metrics = computeGraphMetrics(payload);

    return Response.json({ metrics });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Failed to compute graph metrics.",
      },
      { status: 400 }
    );
  }
}
