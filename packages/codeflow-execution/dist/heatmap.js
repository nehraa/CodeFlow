/**
 * heatmap.ts
 *
 * Build heatmap of execution frequency/timing per node.
 */
// ── Frequency ─────────────────────────────────────────────────────────────────
/**
 * Returns a Map of nodeId → execution count (frequency).
 */
export const getNodeExecutionFrequency = (spans) => {
    const map = new Map();
    for (const span of spans) {
        map.set(span.nodeId, (map.get(span.nodeId) ?? 0) + 1);
    }
    return map;
};
// ── Timing stats ─────────────────────────────────────────────────────────────
/**
 * Returns per-node timing statistics (min, max, avg duration).
 */
export const getNodeTimingStats = (spans) => {
    const byNode = new Map();
    for (const span of spans) {
        if (!byNode.has(span.nodeId)) {
            byNode.set(span.nodeId, []);
        }
        byNode.get(span.nodeId).push(span);
    }
    const result = new Map();
    byNode.forEach((nodeSpans, nodeId) => {
        const durations = nodeSpans.map((s) => s.duration);
        const min = Math.min(...durations);
        const max = Math.max(...durations);
        const total = durations.reduce((sum, d) => sum + d, 0);
        const avg = total / durations.length;
        result.set(nodeId, { min, max, avg });
    });
    return result;
};
// ── Hotspots ─────────────────────────────────────────────────────────────────
/**
 * Returns nodes sorted by totalDuration descending, optionally limited to `limit`.
 */
export const getExecutionHotspots = (spans, limit) => {
    const heatmap = buildHeatmap(spans);
    const sorted = [...heatmap].sort((a, b) => b.totalDuration - a.totalDuration);
    if (limit !== undefined && limit >= 0) {
        return sorted.slice(0, limit);
    }
    return sorted;
};
// ── Heatmap builder ───────────────────────────────────────────────────────────
/**
 * Builds a complete heatmap from execution spans.
 */
export const buildHeatmap = (spans) => {
    const byNode = new Map();
    for (const span of spans) {
        if (!byNode.has(span.nodeId)) {
            byNode.set(span.nodeId, []);
        }
        byNode.get(span.nodeId).push(span);
    }
    return [...byNode.entries()].map(([nodeId, nodeSpans]) => {
        const durations = nodeSpans.map((s) => s.duration);
        const frequency = nodeSpans.length;
        const totalDuration = durations.reduce((sum, d) => sum + d, 0);
        const minDuration = Math.min(...durations);
        const maxDuration = Math.max(...durations);
        const avgDuration = totalDuration / frequency;
        return { nodeId, frequency, totalDuration, minDuration, maxDuration, avgDuration };
    });
};
