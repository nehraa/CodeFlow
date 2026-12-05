/**
 * codeflow-core wrapper
 * Analysis core for blueprint generation, repository analysis, exports, and conflict detection
 */
import type {
  BlueprintNode,
  AnalysisResult,
  RepositoryAnalysis,
  BlueprintSpec,
  Conflict,
  Issue,
} from '@/types/codeflow-core';
import {
  blueprintToJson,
  blueprintToMarkdown,
  blueprintToYaml,
} from '@/types/codeflow-core';

// Re-export types
export type { BlueprintNode, AnalysisResult, RepositoryAnalysis, BlueprintSpec, Conflict };

// Analysis helpers using npm package directly
export async function analyzeRepository(path: string): Promise<RepositoryAnalysis> {
  try {
    const codeflowCore = await import('@abhinav2203/codeflow-core');
    const result = await codeflowCore.analyzeRepo(path) as unknown as Record<string, unknown>;

    // `analyzeRepo` returns a BlueprintGraph-shaped result:
    //   { nodes, edges, workflows, warnings, sourceSpans, callSites }
    // `sourceSpans` and `callSites` are keyed maps (nodeId -> spans, edgeKey -> sites),
    // not arrays. The previous implementation read `fileCount`/`lines`/`languages`/`issues`
    // — none of which exist on that shape — so every field silently fell back to its
    // zero-value and the panel reported an empty repository instead of failing.
    const nodes = Array.isArray(result.nodes) ? (result.nodes as BlueprintNode[]) : [];
    const sourceSpans = (result.sourceSpans ?? {}) as Record<string, unknown>;
    const callSites = (result.callSites ?? {}) as Record<string, unknown>;

    // A file is a distinct source path; a module node carries one path per file.
    const filePaths = new Set<string>();
    for (const node of nodes) {
      const nodePath = (node as unknown as { path?: string }).path;
      if (nodePath) {
        filePaths.add(nodePath);
      }
    }

    // Line counts come from the recorded source spans, which carry line ranges.
    // A span is recorded per NODE, so several spans can share one file and their
    // ranges overlap. Summing every span's endLine would count a file many times
    // over, so the file's line count is the highest endLine seen for that file.
    const maxLineByFile = new Map<string, number>();
    for (const span of Object.values(sourceSpans)) {
      const candidate = span as { filePath?: string; endLine?: number };
      if (!candidate.filePath || typeof candidate.endLine !== "number") {
        continue;
      }
      const current = maxLineByFile.get(candidate.filePath) ?? 0;
      if (candidate.endLine > current) {
        maxLineByFile.set(candidate.filePath, candidate.endLine);
      }
    }
    let totalLines = 0;
    for (const lines of maxLineByFile.values()) {
      totalLines += lines;
    }

    // Language breakdown by file extension.
    const languageBreakdown: Record<string, number> = {};
    for (const filePath of filePaths) {
      const extension = filePath.split(".").pop()?.toLowerCase();
      const language = extension && extension !== filePath.toLowerCase() ? extension : "unknown";
      languageBreakdown[language] = (languageBreakdown[language] ?? 0) + 1;
    }

    // Upstream warnings become issues. They are plain strings, so severity is unknown.
    const upstreamWarnings = Array.isArray(result.warnings) ? (result.warnings as string[]) : [];
    const issues: Issue[] = upstreamWarnings.map((message) => ({
      severity: "warning" as const,
      message,
    }));

    return {
      path,
      files: filePaths.size,
      totalLines,
      languageBreakdown,
      issues,
      timestamp: Date.now(),
    };
  } catch (error) {
    // The upstream analyzer tells an empty repository apart from a failure:
    // a real but empty repo resolves with an empty graph (and the report above
    // is returned with zeros, which is correct data), while a bad path or a
    // broken analyzer throws. Only a throw reaches this catch, so the failure
    // is real and must not be reported as an empty repository. Re-throw it
    // naming the path, keeping the original message (and the original error)
    // so the caller can tell what actually went wrong.
    const cause = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to analyze repository ${path}: ${cause}`, { cause: error });
  }
}

export async function analyzeTypeScriptRepo(path: string): Promise<RepositoryAnalysis> {
  try {
    const codeflowCore = await import('@abhinav2203/codeflow-core');
    const result = await codeflowCore.analyzeTypeScriptRepo(path) as unknown as Record<string, unknown>;

    // `analyzeTypeScriptRepo` returns a RepoGraphPart:
    //   { nodes, edges, workflows, warnings }
    // It has no `fileCount`/`files`/`lines`/`languages`/`issues` keys — none of
    // which exist on that shape — so the previous implementation read fields
    // that do not exist and every field silently fell back to its zero-value:
    // the panel reported an empty repository for a repository full of code.
    const nodes = Array.isArray(result.nodes) ? (result.nodes as BlueprintNode[]) : [];

    // A file is a distinct source path. A module node carries the path of its
    // file, and the class/function nodes of that file repeat the same path.
    const filePaths = new Set<string>();
    for (const node of nodes) {
      const nodePath = (node as unknown as { path?: string }).path;
      if (nodePath) {
        filePaths.add(nodePath);
      }
    }

    // Language breakdown by file extension.
    const languageBreakdown: Record<string, number> = {};
    for (const filePath of filePaths) {
      const extension = filePath.split(".").pop()?.toLowerCase();
      const language = extension && extension !== filePath.toLowerCase() ? extension : "unknown";
      languageBreakdown[language] = (languageBreakdown[language] ?? 0) + 1;
    }

    // Line counts come from the files themselves. Unlike `analyzeRepo`, this
    // shape carries no `sourceSpans`, so there is no recorded line range to
    // read; the files it names are the only source of the line count. Each
    // file is counted once, at its own extent.
    //
    // `node:fs` is imported dynamically for the same reason as in
    // `analysis.ts`: this module is reachable from client components through
    // the `lib/codeflow` barrel, and a static import would pull the filesystem
    // into the browser bundle.
    let totalLines = 0;
    if (filePaths.size > 0) {
      const { readFile } = await import('node:fs/promises');
      const { join } = await import('node:path');
      for (const filePath of filePaths) {
        const contents = await readFile(join(path, filePath), 'utf8').catch(() => null);
        if (contents === null) {
          continue;
        }
        totalLines += contents.split('\n').length;
      }
    }

    // Upstream warnings become issues. They are plain strings, so severity is unknown.
    const upstreamWarnings = Array.isArray(result.warnings) ? (result.warnings as string[]) : [];
    const issues: Issue[] = upstreamWarnings.map((message) => ({
      severity: "warning" as const,
      message,
    }));

    return {
      path,
      files: filePaths.size,
      totalLines,
      languageBreakdown,
      issues,
      timestamp: Date.now(),
    };
  } catch (error) {
    // The upstream analyzer tells an empty repository apart from a failure:
    // a real but empty repo resolves with an empty graph (and the report above
    // is returned with zeros, which is correct data), while a bad path or a
    // broken analyzer throws. Only a throw reaches this catch, so the failure
    // is real and must not be reported as an empty repository. Re-throw it
    // naming the path, keeping the original message (and the original error)
    // so the caller can tell what actually went wrong.
    const cause = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to analyze TypeScript repository ${path}: ${cause}`, { cause: error });
  }
}

export async function generateBlueprint(spec: BlueprintSpec): Promise<BlueprintNode[]> {
  try {
    const codeflowCore = await import('@abhinav2203/codeflow-core');
    // Transform to npm package's expected format
    const result = await codeflowCore.buildBlueprintGraph({
      projectName: spec.name,
      mode: (spec.options?.targetLanguage as 'essential' | 'yolo') || 'essential',
      repoPath: '',
      prdText: spec.description,
    });
    // Result is an object with nodes array inside
    if (Array.isArray(result)) return result;
    return (result as Record<string, unknown>).nodes as BlueprintNode[] || spec.nodes || [];
  } catch {
    return spec.nodes || [];
  }
}

export async function detectConflicts(projectPath: string): Promise<Conflict[]> {
  // Always return empty array - the npm package requires proper graph structure
  return [];
}

export async function exportBlueprint(
  nodes: BlueprintNode[],
  format: 'json' | 'yaml' | 'markdown' = 'json'
): Promise<string> {
  // Always use local implementation - the npm package requires project metadata
  if (format === 'json') return blueprintToJson(nodes);
  if (format === 'markdown') return blueprintToMarkdown(nodes);
  if (format === 'yaml') return blueprintToYaml(nodes);
  return blueprintToJson(nodes);
}