/**
 * node-state-timeline.ts
 *
 * Track each node's state over time.
 */
import type { ExecutionSpan } from "./execution-span.js";
export interface NodeStateTimelineEntry {
    nodeId: string;
    status: ExecutionSpan["status"];
    timestamp: number;
    reason?: string;
}
/**
 * Build a chronological list of all state entries for a specific node.
 */
export declare const buildNodeTimeline: (spans: ExecutionSpan[], nodeId: string) => NodeStateTimelineEntry[];
/**
 * Get the node's status at a specific point in time (frame timestamp).
 * Returns null when the node has no spans before the frame timestamp.
 */
export declare const getNodeStateAtFrame: (spans: ExecutionSpan[], nodeId: string, frameTimestamp: number) => ExecutionSpan["status"] | null;
/**
 * Return only the state transitions (status changes) for a node.
 * Each entry marks when the status changed and what it changed to.
 */
export declare const getStateTransitions: (spans: ExecutionSpan[], nodeId: string) => NodeStateTimelineEntry[];
//# sourceMappingURL=node-state-timeline.d.ts.map