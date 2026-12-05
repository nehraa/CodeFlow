/**
 * Public entry point for the `@abhinav2203/codeflow-store/shared` subpath.
 *
 * The `shared/` directory is compiled to `dist/shared/` but was not reachable
 * through the package's `exports` map, so consumers had to re-implement
 * helpers such as `getStoreRoot` locally. This barrel re-exports them.
 */
export { approvalPath, branchDirForProject, branchPath, checkpointPath, getStoreRoot, latestSessionPath, observabilityPath, reasoningBasePath, reasoningCheckpointDir, runPath, sessionDirForProject, sessionHistoryPath } from "./utils.js";
export { scanRepoFiles } from "./file-tree.js";
export { runCommand } from "./run-command.js";
export { closeTerminalSession, createTerminalSession, getTerminalSession, listTerminalSessions, purgeIdleSessions, shutdownAllTerminalSessions, writeTerminalInput, TERMINAL_REPO_PATH_HEADER } from "./terminal-sessions.js";
//# sourceMappingURL=index.js.map