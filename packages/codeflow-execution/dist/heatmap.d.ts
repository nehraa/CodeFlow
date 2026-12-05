/**
 * heatmap.ts
 *
 * Build heatmap of execution frequency/timing per node.
 */
import type { ExecutionSpan } from "./execution-span.js";
export interface HeatmapEntry {
    nodeId: string;
    frequency: number;
    totalDuration: number;
    minDuration: number;
    maxDuration: number;
    avgDuration: number;
}
/**
 * Returns a Map of nodeId → execution count (frequency).
 */
export declare const getNodeExecutionFrequency: (spans: ExecutionSpan[]) => Map<string, number>;
/**
 * Returns per-node timing statistics (min, max, avg duration).
 */
export declare const getNodeTimingStats: (spans: ExecutionSpan[]) => Map<string, {
    min: number;
    max: number;
    avg: number;
}>;
/**
 * Returns nodes sorted by totalDuration descending, optionally limited to `limit`.
 */
export declare const getExecutionHotspots: (spans: ExecutionSpan[], limit?: number) => HeatmapEntry[];
/**
 * Builds a complete heatmap from execution spans.
 */
export declare const buildHeatmap: (spans: ExecutionSpan[]) => HeatmapEntry[];
//# sourceMappingURL=heatmap.d.ts.map