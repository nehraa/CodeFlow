// Native Response.json() keeps this package framework-agnostic:
// no `next` peer dependency is required to build or run these handlers.

import { detectDrift, healGraph } from "../refactor.js";
import { blueprintGraphSchema } from "@abhinav2203/codeflow-core/schema";

/**
 * POST /api/refactor/heal
 *
 * Body: {@link BlueprintGraph}
 *
 * Detects all drift issues, then auto-heals the graph:
 * removes broken edges, synthesises missing edges from contract calls,
 * and syncs node signatures to match their first contract method.
 *
 * Returns both the detection report and the healed graph.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const graph = blueprintGraphSchema.parse(await request.json());
    const report = detectDrift(graph);
    const result = healGraph(graph, report);

    return Response.json({ report, result });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Failed to heal architectural drift.",
      },
      { status: 400 }
    );
  }
}
