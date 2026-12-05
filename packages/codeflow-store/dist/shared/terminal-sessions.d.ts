export declare const TERMINAL_REPO_PATH_HEADER = "x-codeflow-repo-path";
export type TerminalSessionStatus = "running" | "exited" | "error";
export type TerminalSessionSummary = {
    id: string;
    title: string;
    cwd: string;
    shell: string;
    status: TerminalSessionStatus;
    startedAt: string;
    lastActivityAt: string;
    exitCode: number | null;
};
export type TerminalSessionSnapshot = TerminalSessionSummary & {
    output: string;
    truncated: boolean;
};
/**
 * Sweep the session map and reap sessions that have outlived their useful life.
 *
 * Two cases:
 *  1. Sessions whose status is `"exited"` and whose `lastActivityAt` is more
 *     than `EXPIRED_OUTPUT_GRACE_MS` ago: delete them from the map. This is
 *     the "grace period" — callers that hold the snapshot can still see it
 *     for 60 s after the process dies.
 *  2. Sessions whose status is `"running"` but whose `lastActivityAt` is more
 *     than `IDLE_TIMEOUT_MS` ago: signal them to exit (SIGTERM, with SIGKILL
 *     escalation) and refresh `lastActivityAt` to "now". The session stays
 *     in the map; when the `close` event fires it transitions to `"exited"`
 *     and the next purge cycle handles deletion.
 *
 * Reaping happens in a single pass to avoid mutating the map while iterating.
 */
export declare const purgeIdleSessions: (now?: number) => void;
export declare const listTerminalSessions: () => TerminalSessionSummary[];
export declare const getTerminalSession: (id: string) => TerminalSessionSnapshot | null;
export declare const createTerminalSession: (options?: {
    cwd?: string;
    title?: string;
}) => Promise<TerminalSessionSnapshot>;
export declare const writeTerminalInput: (id: string, input: string, options?: {
    echoInput?: boolean;
}) => Promise<TerminalSessionSnapshot>;
export declare const closeTerminalSession: (id: string) => boolean;
export declare const shutdownAllTerminalSessions: () => void;
/**
 * Test-only helpers. Not part of the public API.
 */
export declare const __testing: {
    resetStateForTests: () => void;
    isSchedulerRunning: () => boolean;
    sessionCount: () => number;
};
//# sourceMappingURL=terminal-sessions.d.ts.map