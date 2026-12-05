/**
 * Public entry point for the `@abhinav2203/codeflow-store/shared` subpath.
 *
 * The `shared/` directory is compiled to `dist/shared/` but was not reachable
 * through the package's `exports` map, so consumers had to re-implement
 * helpers such as `getStoreRoot` locally. This barrel re-exports them.
 */

export {
  approvalPath,
  branchDirForProject,
  branchPath,
  checkpointPath,
  getStoreRoot,
  latestSessionPath,
  observabilityPath,
  reasoningBasePath,
  reasoningCheckpointDir,
  runPath,
  sessionDirForProject,
  sessionHistoryPath
} from "./utils.js";

export { scanRepoFiles, type FileInfo } from "./file-tree.js";

export {
  runCommand,
  type RunCommandOptions,
  type RunCommandResult
} from "./run-command.js";

export {
  closeTerminalSession,
  createTerminalSession,
  getTerminalSession,
  listTerminalSessions,
  purgeIdleSessions,
  shutdownAllTerminalSessions,
  writeTerminalInput,
  TERMINAL_REPO_PATH_HEADER,
  type TerminalSessionSnapshot,
  type TerminalSessionStatus,
  type TerminalSessionSummary
} from "./terminal-sessions.js";
