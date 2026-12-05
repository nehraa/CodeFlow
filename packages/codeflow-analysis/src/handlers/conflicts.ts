// Native Response.json() keeps this package framework-agnostic:
// no `next` peer dependency is required to build or run these handlers.

import { detectGraphConflicts } from "../conflicts.js";
import { conflictCheckRequestSchema } from "@abhinav2203/codeflow-core/schema";

/**
 * POST /api/conflicts
 *
 * Body: { graph: BlueprintGraph, repoPath: string }
 *
 * Compares a blueprint graph against a live TypeScript repository,
 * detecting signature mismatches, summary mismatches, missing-in-repo
 * nodes, and missing-in-blueprint symbols.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const payload = conflictCheckRequestSchema.parse(await request.json());
    const report = await detectGraphConflicts(payload.graph, payload.repoPath);

    return Response.json({ report });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Failed to analyze graph conflicts.",
      },
      { status: 400 }
    );
  }
}
