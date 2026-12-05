// Native Response.json() keeps this package framework-agnostic:
// no `next` peer dependency is required to build or run these handlers.

import { detectDrift } from "../refactor.js";
import { blueprintGraphSchema } from "@abhinav2203/codeflow-core/schema";

/**
 * POST /api/refactor/detect
 *
 * Body: {@link BlueprintGraph}
 *
 * Returns a {@link RefactorReport} describing all detected drift issues:
 * broken edges, missing edges, and signature drift.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const graph = blueprintGraphSchema.parse(await request.json());
    const report = detectDrift(graph);

    return Response.json({ report });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Failed to detect architectural drift.",
      },
      { status: 400 }
    );
  }
}
