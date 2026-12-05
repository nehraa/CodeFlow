/**
 * codeflow-analysis wrapper
 * Analysis engine for codebase metrics and insights
 */
import { useSyncExternalStore } from 'react';
import type {
  AnalysisReport,
  AnalysisIssue,
  CodeMetrics,
  AnalysisEngine,
  AnalysisConfig,
  ComplexityBreakdown,
  Suggestion,
} from '@/types/codeflow-analysis';

// Re-export types
export type { AnalysisReport, AnalysisIssue, CodeMetrics, AnalysisConfig, ComplexityBreakdown, Suggestion };

class AnalysisEngineImpl implements AnalysisEngine {
  private results: Map<string, AnalysisReport> = new Map();
  // Bumped whenever the engine's state changes. `useAnalysis` reads it
  // through useSyncExternalStore so a consumer re-renders when a report
  // arrives, instead of holding the snapshot from its first render.
  private version = 0;
  private listeners = new Set<() => void>();
  // Keyed by `<filePath>::<contentFingerprint>` so that a file whose content
  // changed is re-analysed while an unchanged file still hits the cache.
  private cache: Map<string, AnalysisReport> = new Map();
  // The cache key currently in use for a given file path, used to drop the
  // stale entry when the content of that file changes.
  private cacheKeys: Map<string, string> = new Map();
  private config: AnalysisConfig = {
    maxFileSize: 1000000, // 1MB
    excludePatterns: ['node_modules', '.git', 'dist', 'build'],
    includePatterns: ['**/*.{ts,tsx,js,jsx}'],
    rules: {
      maxComplexity: 20,
      maxLineLength: 120,
      requireDocumentation: false,
    },
  };

  async initialize(): Promise<void> {
    console.log('[codeflow-analysis] Analysis engine initialized');
  }

  async analyzeFile(filePath: string, content: string): Promise<AnalysisReport> {
    // The cache is keyed by path *and* a fingerprint of the content, so
    // re-analysing a file after an edit produces a fresh report instead of
    // the stale one that was computed for the previous content.
    const cacheKey = this.buildCacheKey(filePath, content);
    const cached = this.cache.get(cacheKey);
    if (cached) return cached;

    const result: AnalysisReport = {
      file: filePath,
      metrics: this.calculateMetrics(content),
      issues: this.detectIssues(content),
      suggestions: this.generateSuggestions(content),
    };

    // Drop the superseded entry for this path so the cache does not grow
    // without bound while a file is edited repeatedly.
    const previousKey = this.cacheKeys.get(filePath);
    if (previousKey && previousKey !== cacheKey) {
      this.cache.delete(previousKey);
    }
    this.cacheKeys.set(filePath, cacheKey);

    this.results.set(filePath, result);
    this.cache.set(cacheKey, result);
    this.notify();
    return result;
  }

  private buildCacheKey(filePath: string, content: string): string {
    return `${filePath}::${this.fingerprint(content)}`;
  }

  /**
   * Cheap, deterministic fingerprint of the analysed content. Combines a
   * FNV-1a hash, a second independent accumulator and the content length so
   * that different contents practically never share a fingerprint.
   */
  private fingerprint(content: string): string {
    let fnv = 0x811c9dc5;
    let djb2 = 5381;
    for (let i = 0; i < content.length; i++) {
      const code = content.charCodeAt(i);
      fnv ^= code;
      fnv = Math.imul(fnv, 0x01000193) >>> 0;
      djb2 = (Math.imul(djb2, 33) + code) >>> 0;
    }
    return `${fnv.toString(36)}-${djb2.toString(36)}-${content.length.toString(36)}`;
  }

  private calculateMetrics(content: string) {
    const lines = content.split('\n');
    const codeLines = lines.filter(
      (l) => l.trim() && !l.trim().startsWith('//') && !l.trim().startsWith('/*')
    );
    const commentLines = lines.filter(
      (l) => l.trim().startsWith('//') || l.trim().startsWith('/*')
    );
    const blankLines = lines.filter((l) => !l.trim()).length;

    return {
      lines: lines.length,
      complexity: this.calculateComplexity(content),
      maintainability: this.calculateMaintainability(lines.length, commentLines.length),
    };
  }

  private calculateComplexity(content: string): number {
    const patterns = [
      /if\s*\(/g,
      /else\s+/g,
      /while\s*\(/g,
      /for\s*\(/g,
      /case\s+/g,
      /&&|\|\|/g,
      /catch\s*\(/g,
    ];

    let complexity = 1;
    for (const pattern of patterns) {
      const matches = content.match(pattern);
      if (matches) complexity += matches.length;
    }

    return Math.min(complexity, 100);
  }

  private calculateMaintainability(totalLines: number, commentLines: number): number {
    const commentRatio = commentLines / Math.max(totalLines, 1);
    const baseScore = 100 - totalLines / 100;
    return Math.max(0, Math.min(100, baseScore + commentRatio * 20));
  }

  private detectIssues(content: string): AnalysisIssue[] {
    const issues: AnalysisIssue[] = [];

    // Check for TODO without ticket reference
    const todoMatches = content.match(/TODO(?!\s*\[)/g);
    if (todoMatches) {
      issues.push({
        severity: 'warning',
        message: 'TODO found without ticket reference',
        rule: 'no-orphaned-todo',
      });
    }

    // Check for console.log
    const consoleMatches = content.match(/console\.(log|warn|error)/g);
    if (consoleMatches) {
      issues.push({
        severity: 'info',
        message: `Found ${consoleMatches.length} console statement(s)`,
        rule: 'no-console',
      });
    }

    // Check for long lines
    const lines = content.split('\n');
    lines.forEach((line, i) => {
      const maxLen = this.config.rules?.maxLineLength;
      if (maxLen && line.length > maxLen) {
        issues.push({
          severity: 'info',
          message: `Line exceeds ${maxLen} characters`,
          line: i + 1,
          rule: 'max-line-length',
        });
      }
    });

    // Check for unused variables (simplified)
    const unusedVarMatches = content.match(/const\s+\w+\s*=\s*[^;]+;/g);
    if (unusedVarMatches && unusedVarMatches.length > 10) {
      issues.push({
        severity: 'warning',
        message: 'High number of variable declarations - consider refactoring',
        rule: 'complex-declaration',
      });
    }

    return issues;
  }

  private generateSuggestions(content: string): Suggestion[] {
    const suggestions: Suggestion[] = [];

    if (content.length > 5000) {
      suggestions.push({
        type: 'refactor',
        message: 'File exceeds 5000 lines - consider splitting into smaller modules',
        effort: 'high',
      });
    }

    if (!content.includes('//') && !content.includes('/*')) {
      suggestions.push({
        type: 'best-practice',
        message: 'No comments found - consider adding documentation',
        effort: 'low',
      });
    }

    return suggestions;
  }

  /**
   * Walks the project directory and measures the source files it finds.
   *
   * The upstream `@abhinav2203/codeflow-analysis` package analyses a
   * blueprint graph rather than a directory, so this traversal is local to
   * the IDE. `node:fs` is imported dynamically: this module is reachable
   * from client components through the `lib/codeflow` barrel, and a static
   * import would pull the filesystem into the browser bundle.
   */
  async analyzeProject(projectPath: string): Promise<CodeMetrics> {
    const { readdir, readFile, stat } = await import('node:fs/promises');
    const { join, relative, extname } = await import('node:path');

    const sourceExtensions = new Set(['.ts', '.tsx', '.js', '.jsx']);
    const excluded = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage']);
    const maxFileSize = this.config.maxFileSize ?? 1000000;

    const collect = async (dir: string): Promise<string[]> => {
      const entries = await readdir(dir, { withFileTypes: true });
      const files: string[] = [];
      for (const entry of entries) {
        if (excluded.has(entry.name)) continue;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) {
          files.push(...(await collect(full)));
        } else if (entry.isFile() && sourceExtensions.has(extname(entry.name))) {
          files.push(full);
        }
      }
      return files;
    };

    const files = await collect(projectPath);

    let totalLines = 0;
    let codeLines = 0;
    let commentLines = 0;
    let blankLines = 0;
    let largestFile: { path: string; lines: number } | undefined;

    for (const file of files) {
      const stats = await stat(file).catch(() => null);
      if (!stats || stats.size > maxFileSize) continue;

      const content = await readFile(file, 'utf8');
      const lines = content.split('\n');
      totalLines += lines.length;

      let inBlockComment = false;
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          blankLines += 1;
          continue;
        }
        if (inBlockComment) {
          commentLines += 1;
          if (trimmed.includes('*/')) inBlockComment = false;
          continue;
        }
        if (trimmed.startsWith('//')) {
          commentLines += 1;
          continue;
        }
        if (trimmed.startsWith('/*')) {
          commentLines += 1;
          if (!trimmed.includes('*/')) inBlockComment = true;
          continue;
        }
        codeLines += 1;
      }

      if (!largestFile || lines.length > largestFile.lines) {
        largestFile = { path: relative(projectPath, file), lines: lines.length };
      }
    }

    return {
      totalLines,
      codeLines,
      commentLines,
      blankLines,
      files: files.length,
      averageFileLength: files.length > 0 ? Math.round(totalLines / files.length) : 0,
      largestFile,
    };
  }

  getResults(): AnalysisReport[] {
    return Array.from(this.results.values());
  }

  clearCache(): void {
    this.cache.clear();
    this.cacheKeys.clear();
    this.notify();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getVersion(): number {
    return this.version;
  }

  private notify(): void {
    this.version += 1;
    for (const listener of this.listeners) {
      listener();
    }
  }

  getSummary(): {
    totalFiles: number;
    totalIssues: number;
    averageComplexity: number;
  } {
    const results = this.getResults();
    const totalIssues = results.reduce((sum, r) => sum + r.issues.length, 0);
    const avgComplexity =
      results.length > 0
        ? results.reduce((sum, r) => sum + r.metrics.complexity, 0) / results.length
        : 0;

    return {
      totalFiles: results.length,
      totalIssues,
      averageComplexity: Math.round(avgComplexity),
    };
  }
}

// Singleton
let analysis: AnalysisEngine | null = null;

export function getAnalysisEngine(): AnalysisEngine {
  if (!analysis) {
    analysis = new AnalysisEngineImpl();
  }
  return analysis;
}

// React hook for analysis
export function useAnalysis() {
  const engine = getAnalysisEngine();

  // Subscribing to the engine's version is what makes this a hook: without
  // it the component keeps the snapshot it took on its first render and
  // never shows a report that arrived later.
  useSyncExternalStore(
    (onStoreChange) => engine.subscribe(onStoreChange),
    () => engine.getVersion(),
    () => engine.getVersion()
  );

  return {
    results: engine.getResults(),
    summary: engine.getSummary(),
    analyzeFile: (path: string, content: string) => engine.analyzeFile(path, content),
    analyzeProject: (path: string) => engine.analyzeProject(path),
    clearCache: () => engine.clearCache(),
  };
}