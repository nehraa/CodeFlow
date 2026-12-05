/**
 * ghostnodes.ts
 *
 * Track proposed/intended execution paths — nodes that haven't run yet.
 */
import type { BlueprintGraph } from "@abhinav2203/codeflow-core";
export type GhostState = "proposed" | "confirmed" | "skipped";
export interface GhostNodeState {
    nodeId: string;
    state: GhostState;
    confirmedAt?: number;
}
export declare class GhostNodeTracker {
    states: Map<string, GhostNodeState>;
    private readonly _graph;
    constructor(graph: BlueprintGraph);
    getState(nodeId: string): GhostNodeState | undefined;
    getAllStates(): Map<string, GhostNodeState>;
}
/**
 * Creates a GhostNodeTracker and marks all graph nodes as 'proposed'.
 */
export declare const trackGhostNodes: (graph: BlueprintGraph) => GhostNodeTracker;
/**
 * Updates a node's ghost state and sets confirmedAt when confirming.
 */
export declare const updateGhostState: (tracker: GhostNodeTracker, nodeId: string, newState: GhostState) => void;
/**
 * Returns proposed nodes in dependency order (topological sort).
 */
export declare const getProposedPath: (tracker: GhostNodeTracker) => string[];
//# sourceMappingURL=ghostnodes.d.ts.map