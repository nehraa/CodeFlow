// Native Response.json() keeps this package framework-agnostic:
// no `next` peer dependency is required to build or run these handlers.

import { detectSmells } from "../smells.js";
import { blueprintGraphSchema } from "@abhinav2203/codeflow-core/schema";

/**
 * POST /api/analysis/smells
 *
 * Body: {@link BlueprintGraph}
 *
 * Returns an architecture smell report including god-node, hub-node,
 * orphan-node, tight-coupling, unstable-dependency, and scattered-responsibility
 * detections along with an overall health score.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const payload = blueprintGraphSchema.parse(await request.json());
    const report = detectSmells(payload);

    return Response.json({ report });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Failed to detect architecture smells.",
      },
      { status: 400 }
    );
  }
}
