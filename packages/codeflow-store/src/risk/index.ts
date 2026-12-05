import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import type { BlueprintGraph, RiskFactor, RiskReport, RunPlan } from "@abhinav2203/codeflow-core/schema";

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80) || "node";

export type ExportRiskAssessment = {
  fingerprint: string;
  outputDir: string;
  riskReport: RiskReport;
  hasExistingOutput: boolean;
};

const scoreToLevel = (score: number): RiskReport["level"] => {
  if (score >= 6) {
    return "high";
  }

  if (score >= 3) {
    return "medium";
  }

  return "low";
};

const createFingerprint = (graph: BlueprintGraph, runPlan: RunPlan, outputDir: string): string =>
  createHash("sha256")
    .update(
      JSON.stringify({
        projectName: graph.projectName,
        mode: graph.mode,
        outputDir,
        nodes: graph.nodes.map((node) => node.id).sort(),
        edges: graph.edges.map((edge) => `${edge.kind}:${edge.from}:${edge.to}`).sort(),
        tasks: runPlan.tasks.map((task) => `${task.id}:${task.batchIndex}`).sort()
      })
    )
    .digest("hex");

const resolveWorkspaceRoot = (): string => {
  const configuredRoot = process.env.CODEFLOW_WORKSPACE_ROOT?.trim();
  if (configuredRoot) {
    return path.resolve(configuredRoot);
  }

  return path.join(process.cwd(), "artifacts");
};

const resolveDefaultOutputDir = (graph: BlueprintGraph): string => {
  const workspaceRoot = resolveWorkspaceRoot();
  if (process.env.CODEFLOW_WORKSPACE_ROOT?.trim()) {
    return path.resolve(workspaceRoot, "artifacts", slugify(graph.projectName));
  }

  return path.resolve(workspaceRoot, slugify(graph.projectName));
};

const resolveOutputDir = (graph: BlueprintGraph, outputDir?: string): string =>
  outputDir && outputDir.trim()
    ? path.resolve(outputDir)
    : resolveDefaultOutputDir(graph);

export const assessExportRisk = async (
  graphOrOptions: BlueprintGraph | { graph: BlueprintGraph; runPlan: RunPlan; outputDir?: string } | null,
  runPlanOrUndefined?: RunPlan,
  outputDir?: string
): Promise<ExportRiskAssessment> => {
  let graph: BlueprintGraph;
  let runPlan: RunPlan;

  // Support both assessExportRisk(graph, runPlan, outputDir) and assessExportRisk({ graph, runPlan, outputDir })
  if (
    graphOrOptions != null &&
    typeof graphOrOptions === "object" &&
    !Array.isArray(graphOrOptions) &&
    "graph" in graphOrOptions &&
    "runPlan" in (graphOrOptions as any)
  ) {
    const opts = graphOrOptions as { graph: BlueprintGraph; runPlan: RunPlan; outputDir?: string };
    graph = opts.graph;
    runPlan = opts.runPlan;
    outputDir = opts.outputDir;
  } else if (graphOrOptions != null && typeof graphOrOptions === "object" && !Array.isArray(graphOrOptions)) {
    // graphOrOptions is a plain object but NOT in object form (missing graph or runPlan).
    // Check which key was provided to give a helpful error.
    const keys = Object.keys(graphOrOptions as object);
    if (keys.includes("plan")) {
      throw new Error(
        `assessExportRisk: found key 'plan' but expected 'runPlan'. ` +
        `Use { runPlan: RunPlan, ... } not { plan: RunPlan, ... }`
      );
    }
    // Treat it as a BlueprintGraph passed in the positional form: assessExportRisk(graph, runPlan, outputDir).
    graph = graphOrOptions as BlueprintGraph;
    runPlan = runPlanOrUndefined as RunPlan;
  } else {
    if (graphOrOptions == null) {
      throw new Error(
        `assessExportRisk: graph must be a BlueprintGraph or { graph, runPlan, outputDir }; received null`
      );
    }
    throw new Error(
      `assessExportRisk: graph must be a BlueprintGraph or { graph, runPlan, outputDir }; received: ${JSON.stringify(graphOrOptions)}`
    );
  }

  // Validate graph has required properties
  if (!graph || typeof graph !== "object" || !graph.projectName || typeof graph.projectName !== "string") {
    throw new Error(
      `assessExportRisk: graph.projectName is required and must be a non-empty string; received: ${JSON.stringify(graph?.projectName)}`
    );
  }

  // Validate runPlan
  if (!runPlan || typeof runPlan !== "object" || !Array.isArray(runPlan.tasks)) {
    throw new Error(
      `assessExportRisk: runPlan is required and must be a RunPlan object with tasks array; received: ${JSON.stringify(runPlan)}`
    );
  }
  const resolvedOutputDir = resolveOutputDir(graph, outputDir);
  const factors: RiskFactor[] = [];
  const repoBackedNodeCount = graph.nodes.filter((node) =>
    (node.sourceRefs ?? []).some((ref) => ref.kind === "repo")
  ).length;
  const exists = await fs
    .stat(resolvedOutputDir)
    .then((stats) => stats.isDirectory())
    .catch(() => false);
  const existingEntries = exists ? (await fs.readdir(resolvedOutputDir)).filter(Boolean) : [];
  const hasExistingOutput = existingEntries.length > 0;
  const workspaceRoot = resolveWorkspaceRoot();
  const defaultOutputDir = resolveDefaultOutputDir(graph);

  if (hasExistingOutput) {
    factors.push({
      code: "overwrite-existing-output",
      message: `Output directory ${resolvedOutputDir} already contains files.`,
      score: 4
    });
  }

  if (outputDir && path.resolve(outputDir) !== defaultOutputDir) {
    factors.push({
      code: "custom-output-dir",
      message: `Artifacts will be written to a custom directory: ${resolvedOutputDir}.`,
      score: 1
    });
  }

  const relativeOutputDir = path.relative(workspaceRoot, resolvedOutputDir);
  if (relativeOutputDir.startsWith("..") || path.isAbsolute(relativeOutputDir)) {
    factors.push({
      code: "outside-workspace",
      message: `Output directory is outside the workspace root: ${resolvedOutputDir}.`,
      score: 2
    });
  }

  if (repoBackedNodeCount > 0) {
    factors.push({
      code: "repo-backed-context",
      message: `${repoBackedNodeCount} blueprint nodes were derived from a real repo.`,
      score: 1
    });
  }

  if (runPlan.tasks.length >= 20) {
    factors.push({
      code: "large-task-set",
      message: `Execution plan contains ${runPlan.tasks.length} tasks.`,
      score: 2
    });
  }

  if (runPlan.batches.length >= 6) {
    factors.push({
      code: "deep-execution-plan",
      message: `Execution plan spans ${runPlan.batches.length} batches.`,
      score: 1
    });
  }

  if (graph.mode === "yolo") {
    factors.push({
      code: "yolo-mode",
      message: "Yolo mode bypasses approval gates.",
      score: 2
    });
  }

  const score = factors.reduce((total, factor) => total + factor.score, 0);
  const riskReport: RiskReport = {
    score,
    level: scoreToLevel(score),
    requiresApproval: graph.mode === "essential" && (hasExistingOutput || score >= 4),
    factors
  };

  return {
    fingerprint: createFingerprint(graph, runPlan, resolvedOutputDir),
    outputDir: resolvedOutputDir,
    riskReport,
    hasExistingOutput
  };
};
