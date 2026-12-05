/**
 * Regression tests for `analyzeRepository`.
 *
 * These live in their own file because they need to mock the upstream
 * `@abhinav2203/codeflow-core` package. Jest gives every test file its own
 * module registry, so the mock here cannot leak into the other suites.
 *
 * The mock is required at all: the published package ships ESM that uses
 * `import.meta`, which the CommonJS transform used by this repo's Jest setup
 * cannot parse, so the real module cannot be imported in a test.
 */
import { describe, expect, it, jest } from '@jest/globals';

jest.mock('@abhinav2203/codeflow-core', () => ({
  analyzeRepo: jest.fn(async (repoPath: string) => {
    const nodeFs = jest.requireActual<typeof import('fs')>('fs');
    const stats = await nodeFs.promises.stat(repoPath).catch(() => null);
    if (!stats?.isDirectory()) {
      // Same message the real analyzer throws (codeflow-core/src/analyzer/repo.ts).
      throw new Error(`Repo path does not exist or is not a directory: ${repoPath}`);
    }
    // A real but empty repository: the analyzer resolves with an empty graph
    // and a warning, rather than throwing.
    return {
      nodes: [],
      edges: [],
      workflows: [],
      warnings: [`No supported source files found under ${repoPath}.`],
      sourceSpans: {},
      callSites: {},
    };
  }),
}));

import { analyzeRepository } from './core';

const NON_EXISTENT_PATH = '/nonexistent/path/xyz';

describe('analyzeRepository', () => {
  it('rejects instead of reporting an empty repository when the path does not exist', async () => {
    await expect(analyzeRepository(NON_EXISTENT_PATH)).rejects.toThrow(
      /Repo path does not exist or is not a directory/
    );
  });

  it('names the repository path and the underlying cause in the error', async () => {
    const error = await analyzeRepository(NON_EXISTENT_PATH).catch((thrown: unknown) => thrown);

    expect(error).toBeInstanceOf(Error);
    const message = (error as Error).message;
    expect(message).toContain(NON_EXISTENT_PATH);
    expect(message).toContain('Repo path does not exist or is not a directory');
  });

  it('keeps the original error as the cause', async () => {
    const error = await analyzeRepository(NON_EXISTENT_PATH).catch((thrown: unknown) => thrown);

    expect((error as Error).cause).toBeInstanceOf(Error);
    expect(((error as Error).cause as Error).message).toContain(
      'Repo path does not exist or is not a directory'
    );
  });

  it('still returns a normal report for a real but empty repository', async () => {
    const nodeFs = jest.requireActual<typeof import('fs')>('fs');
    const nodePath = jest.requireActual<typeof import('path')>('path');
    const nodeOs = jest.requireActual<typeof import('os')>('os');
    const emptyRepo = nodeFs.mkdtempSync(nodePath.join(nodeOs.tmpdir(), 'codeflow-empty-'));

    const report = await analyzeRepository(emptyRepo);

    expect(report.path).toBe(emptyRepo);
    expect(report.files).toBe(0);
    expect(report.totalLines).toBe(0);
    expect(report.languageBreakdown).toEqual({});
  });
});
