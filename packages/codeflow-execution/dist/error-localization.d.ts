/**
 * error-localization.ts
 *
 * Map errors back to specific nodes and execution steps.
 */
import type { ExecutionSpan } from "./execution-span.js";
export interface LocalizedError {
    nodeId: string | null;
    stepIndex: number | null;
    message: string;
    stackTrace?: string;
}
/**
 * Find which node's stack trace contains the error message.
 * Returns the first matching span's nodeId and index.
 */
export declare const localizeError: (errorMessage: string, spans: ExecutionSpan[]) => LocalizedError;
/**
 * Get the most relevant ExecutionSpan for a given node —
 * the most recent failed/warning span, or null if all spans are successful.
 */
export declare const getErrorContext: (spans: ExecutionSpan[], nodeId: string) => ExecutionSpan | null;
/**
 * Build a human-readable error report from an error message and spans.
 */
export declare const buildErrorReport: (errorMessage: string, spans: ExecutionSpan[]) => string;
//# sourceMappingURL=error-localization.d.ts.map