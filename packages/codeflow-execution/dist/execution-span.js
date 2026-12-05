/**
 * execution-span.ts
 *
 * Records timing, state changes, and stack traces per execution step.
 * This is the foundational type for other tracking modules.
 */
// ── Factory ────────────────────────────────────────────────────────────────────
/**
 * Creates an ExecutionSpan with the given options.
 * status defaults to "idle" and duration defaults to 0.
 */
export const createExecutionSpan = (opts) => ({
    nodeId: opts.nodeId,
    status: opts.status ?? "idle",
    duration: opts.duration ?? 0,
    timestamp: opts.timestamp,
    metadata: opts.metadata
});
// ── Transformations ──────────────────────────────────────────────────────────
/**
 * Attaches a stack trace to an existing span, returning a new span.
 * Does not mutate the original span.
 */
export const attachStackTrace = (span, stackTrace) => ({
    ...span,
    stackTrace
});
/**
 * Converts an ExecutionSpan to a TraceEvent.
 */
export const spanToTraceEvent = (span) => {
    const event = {
        name: span.nodeId,
        timestamp: span.timestamp
    };
    if (span.duration > 0) {
        event.duration = span.duration;
    }
    if (span.nodeId) {
        event.nodeId = span.nodeId;
    }
    return event;
};
// ── Aggregation ───────────────────────────────────────────────────────────────
/**
 * Aggregates execution spans into per-node statistics.
 */
export const aggregateSpanStats = (spans) => {
    const map = new Map();
    for (const span of spans) {
        if (!map.has(span.nodeId)) {
            map.set(span.nodeId, {
                nodeId: span.nodeId,
                count: 0,
                totalDuration: 0,
                successCount: 0,
                failedCount: 0
            });
        }
        const stats = map.get(span.nodeId);
        stats.count += 1;
        stats.totalDuration += span.duration;
        if (span.status === "success") {
            stats.successCount += 1;
        }
        else if (span.status === "failed" || span.status === "warning") {
            stats.failedCount += 1;
        }
    }
    return map;
};
