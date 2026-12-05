import { describe, expect, it } from '@jest/globals';
import { act, render } from '@testing-library/react';
import { createElement } from 'react';
import path from 'node:path';

import { getAnalysisEngine, useAnalysis } from './analysis';

/** Fixture project with three source files and one excluded node_modules dir. */
const FIXTURE_DIR = path.resolve(__dirname, '../../../test-fixtures/analysis-project');

describe('getAnalysisEngine', () => {
  it('returns the same engine instance on every call', () => {
    const first = getAnalysisEngine();
    const second = getAnalysisEngine();

    expect(first).toBe(second);
  });

  describe('analyzeFile', () => {
    it('reports the file path that was analysed', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-report-path.ts', 'const a = 1;');

      expect(report.file).toBe('src/unique-report-path.ts');
    });

    it('counts the lines of the analysed content', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-lines.ts', 'const a = 1;\nconst b = 2;\nconst c = 3;');

      expect(report.metrics.lines).toBe(3);
    });

    it('starts the complexity score at one for trivial code', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-trivial.ts', 'const a = 1;');

      expect(report.metrics.complexity).toBe(1);
    });

    it('raises the complexity score for branching code', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile(
        'src/unique-branching.ts',
        'if (a) {}\nif (b) {}\nwhile (c) {}\nfor (;;) {}\ntry {} catch (e) {}\nif (d && e) {}'
      );

      expect(report.metrics.complexity).toBeGreaterThan(1);
    });

    it('keeps the maintainability score within the zero to one hundred range', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-maintainability.ts', 'const a = 1;');

      expect(report.metrics.maintainability).toBeGreaterThanOrEqual(0);
      expect(report.metrics.maintainability).toBeLessThanOrEqual(100);
    });

    it('reports a TODO without a ticket reference as a warning', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-todo.ts', '// TODO: fix this');

      const issue = report.issues.find((i) => i.rule === 'no-orphaned-todo');
      expect(issue).toBeDefined();
      expect(issue?.severity).toBe('warning');
    });

    it('does not report a TODO that carries a ticket reference', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-todo-referenced.ts', '// TODO[ABC] fix this');

      expect(report.issues.find((i) => i.rule === 'no-orphaned-todo')).toBeUndefined();
    });

    it('counts console statements', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile(
        'src/unique-console.ts',
        'console.log("a");\nconsole.warn("b");'
      );

      const issue = report.issues.find((i) => i.rule === 'no-console');
      expect(issue?.severity).toBe('info');
      expect(issue?.message).toContain('2');
    });

    it('reports lines that exceed the maximum line length', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-long-line.ts', `const a = '${'x'.repeat(200)}';`);

      const issue = report.issues.find((i) => i.rule === 'max-line-length');
      expect(issue).toBeDefined();
      expect(issue?.line).toBe(1);
    });

    it('warns when a file declares an unusually large number of variables', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile(
        'src/unique-many-declarations.ts',
        Array.from({ length: 12 }, (_, i) => `const variable${i} = ${i};`).join('\n')
      );

      expect(report.issues.find((i) => i.rule === 'complex-declaration')?.severity).toBe('warning');
    });

    it('suggests adding documentation when the file has no comments', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-no-comments.ts', 'const a = 1;');

      const suggestion = report.suggestions?.find((s) => s.type === 'best-practice');
      expect(suggestion?.effort).toBe('low');
    });

    it('suggests splitting a file that is larger than five thousand characters', async () => {
      const engine = getAnalysisEngine();

      const report = await engine.analyzeFile('src/unique-large-file.ts', 'x'.repeat(5001));

      expect(report.suggestions?.find((s) => s.type === 'refactor')?.effort).toBe('high');
    });

    it('re-analyses the file when its content changed', async () => {
      const engine = getAnalysisEngine();
      const path = 'src/unique-changed-content.ts';

      const first = await engine.analyzeFile(path, 'const a = 1;\nconst b = 2;\nconst c = 3;');
      const second = await engine.analyzeFile(path, 'const a = 1;');

      expect(second.metrics.lines).toBe(1);
      expect(second).not.toBe(first);
    });

    it('reuses the cached report when the content did not change', async () => {
      const engine = getAnalysisEngine();
      const path = 'src/unique-unchanged-content.ts';
      const content = 'const a = 1;\nconst b = 2;';

      const first = await engine.analyzeFile(path, content);
      const second = await engine.analyzeFile(path, content);

      expect(second).toBe(first);
      expect(second.metrics.lines).toBe(2);
    });
  });

  describe('analyzeProject', () => {
    it('counts the source files it finds in the directory', async () => {
      const metrics = await getAnalysisEngine().analyzeProject(FIXTURE_DIR);

      expect(metrics.files).toBe(3);
    });

    it('measures the total line count of the project', async () => {
      const metrics = await getAnalysisEngine().analyzeProject(FIXTURE_DIR);

      expect(metrics.totalLines).toBeGreaterThan(0);
    });

    it('accounts for every line as code, comment or blank', async () => {
      const metrics = await getAnalysisEngine().analyzeProject(FIXTURE_DIR);

      expect(metrics.codeLines + metrics.commentLines + metrics.blankLines).toBe(
        metrics.totalLines
      );
    });

    it('reports the average file length', async () => {
      const metrics = await getAnalysisEngine().analyzeProject(FIXTURE_DIR);

      expect(metrics.averageFileLength).toBe(
        Math.round(metrics.totalLines / metrics.files)
      );
    });

    it('reports the largest file by line count', async () => {
      const metrics = await getAnalysisEngine().analyzeProject(FIXTURE_DIR);

      expect(metrics.largestFile).toBeDefined();
      expect(metrics.largestFile?.lines).toBeGreaterThan(0);
    });

    it('ignores directories that are excluded from analysis', async () => {
      const metrics = await getAnalysisEngine().analyzeProject(FIXTURE_DIR);

      expect(metrics.files).toBe(3);
    });
  });

  describe('useAnalysis', () => {
    it('re-renders when the engine produces a new report', async () => {
      const renders: number[] = [];

      function Probe() {
        const { results } = useAnalysis();
        renders.push(results.length);
        return null;
      }

      const view = render(createElement(Probe));
      await act(async () => {
        await getAnalysisEngine().analyzeFile('probe.ts', 'export const a = 1;\n');
      });

      view.unmount();

      expect(renders.length).toBeGreaterThan(1);
      expect(renders[renders.length - 1]).toBeGreaterThan(renders[0]);
    });
  });

  describe('getResults', () => {
    it('returns an entry for every analysed file', async () => {
      const engine = getAnalysisEngine();
      await engine.analyzeFile('src/unique-results-a.ts', 'const a = 1;');
      await engine.analyzeFile('src/unique-results-b.ts', 'const b = 2;');

      const files = engine.getResults().map((r) => r.file);

      expect(files).toContain('src/unique-results-a.ts');
      expect(files).toContain('src/unique-results-b.ts');
    });
  });

  describe('getSummary', () => {
    it('reports the number of analysed files', async () => {
      const engine = getAnalysisEngine();
      await engine.analyzeFile('src/unique-summary-a.ts', 'const a = 1;');
      await engine.analyzeFile('src/unique-summary-b.ts', 'const b = 2;');

      expect(engine.getSummary().totalFiles).toBeGreaterThanOrEqual(2);
    });

    it('reports a rounded average complexity', async () => {
      const engine = getAnalysisEngine();
      await engine.analyzeFile('src/unique-summary-complexity.ts', 'if (a) {}\nif (b) {}');

      const { averageComplexity } = engine.getSummary();

      expect(Number.isInteger(averageComplexity)).toBe(true);
    });

    it('counts the total number of reported issues', async () => {
      const engine = getAnalysisEngine();
      await engine.analyzeFile('src/unique-summary-issues.ts', '// TODO: fix\nconsole.log("x");');

      expect(engine.getSummary().totalIssues).toBeGreaterThanOrEqual(2);
    });
  });

  describe('clearCache', () => {
    it('re-analyses the file when the cache is cleared', async () => {
      const engine = getAnalysisEngine();
      const path = 'src/unique-cache-clear.ts';

      await engine.analyzeFile(path, 'const a = 1;\nconst b = 2;\nconst c = 3;');
      engine.clearCache();
      const report = await engine.analyzeFile(path, 'const a = 1;');

      expect(report.metrics.lines).toBe(1);
    });

    it('computes a fresh report for unchanged content once the cache is cleared', async () => {
      const engine = getAnalysisEngine();
      const path = 'src/unique-cache-clear-same-content.ts';
      const content = 'const a = 1;\nconst b = 2;';

      const before = await engine.analyzeFile(path, content);
      engine.clearCache();
      const after = await engine.analyzeFile(path, content);

      expect(after.metrics.lines).toBe(2);
      expect(after).not.toBe(before);
    });

    it('does not remove the entries from the results list', async () => {
      const engine = getAnalysisEngine();
      await engine.analyzeFile('src/unique-cache-results.ts', 'const a = 1;');
      const countBefore = engine.getResults().length;

      engine.clearCache();

      expect(engine.getResults()).toHaveLength(countBefore);
    });
  });
});
