/**
 * execution-span.ts
 *
 * Records timing, state changes, and stack traces per execution step.
 * This is the foundational type for other tracking modules.
 */
/**
 * Runtime status of an execution span.
 *
 * NOTE: this is intentionally NOT the blueprint `NodeStatus` exported by
 * `@abhinav2203/codeflow-core`. That enum models the *blueprint lifecycle*
 * ("spec_only" | "implemented" | "verified" | "connected"), while a span
 * records what happened while code was actually running. Importing the core
 * `NodeStatus` here would both clash with this declaration and mis-type every
 * runtime status, so the span vocabulary is kept local.
 */
export type NodeStatus = "idle" | "running" | "success" | "failed" | "warning";
export interface ExecutionSpan {
    nodeId: string;
    status: NodeStatus;
    duration: number;
    timestamp: number;
    stackTrace?: string;
    metadata?: Record<string, unknown>;
}
export interface TraceEvent {
    name: string;
    timestamp: number;
    duration?: number;
    nodeId?: string;
}
export interface SpanStats {
    nodeId: string;
    count: number;
    totalDuration: number;
    successCount: number;
    failedCount: number;
}
/**
 * Creates an ExecutionSpan with the given options.
 * status defaults to "idle" and duration defaults to 0.
 */
export declare const createExecutionSpan: (opts: {
    nodeId: string;
    status?: NodeStatus;
    duration?: number;
    timestamp: number;
    metadata?: Record<string, unknown>;
}) => ExecutionSpan;
/**
 * Attaches a stack trace to an existing span, returning a new span.
 * Does not mutate the original span.
 */
export declare const attachStackTrace: (span: ExecutionSpan, stackTrace: string) => ExecutionSpan;
/**
 * Converts an ExecutionSpan to a TraceEvent.
 */
export declare const spanToTraceEvent: (span: ExecutionSpan) => TraceEvent;
/**
 * Aggregates execution spans into per-node statistics.
 */
export declare const aggregateSpanStats: (spans: ExecutionSpan[]) => Map<string, SpanStats>;
//# sourceMappingURL=execution-span.d.ts.map