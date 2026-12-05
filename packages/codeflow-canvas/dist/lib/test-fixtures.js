/**
 * Shared test fixtures for codeflow-canvas.
 *
 * The JSON blueprints under `test-fixtures/` are loaded from disk at runtime
 * (mirroring the convention in codeflow-prd / codeflow-core) and validated
 * against the codeflow-core schema so a malformed fixture fails loudly.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { blueprintGraphSchema } from "@abhinav2203/codeflow-core/schema";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
/** Absolute path to the package's `test-fixtures/` directory. */
export const FIXTURES_DIR = path.resolve(__dirname, "../../test-fixtures");
const readBlueprintFixture = (name) => {
    const raw = JSON.parse(readFileSync(path.join(FIXTURES_DIR, name), "utf8"));
    const parsed = blueprintGraphSchema.safeParse(raw);
    if (!parsed.success) {
        throw new Error(`Fixture ${name} is not a valid BlueprintGraph: ${parsed.error.message}`);
    }
    return parsed.data;
};
/** Smallest valid blueprint: a single `function` node with no edges. */
export const minimalBlueprintFixture = () => readBlueprintFixture("minimal-blueprint.json");
/** Realistic blueprint: api -> class -> function plus a module, with edges and a workflow. */
export const sampleBlueprintFixture = () => readBlueprintFixture("sample-blueprint.json");
/** Builds a minimal but schema-shaped blueprint node. */
export const makeNode = (overrides = {}) => ({
    id: "node-1",
    kind: "function",
    name: "hello",
    summary: "Say hello",
    contract: {
        summary: "Say hello",
        responsibilities: [],
        inputs: [],
        outputs: []
    },
    sourceRefs: [],
    generatedRefs: [],
    traceRefs: [],
    ...overrides
});
/** Builds an empty blueprint that individual tests can populate. */
export const makeGraph = (overrides = {}) => ({
    projectName: "Test Project",
    mode: "essential",
    phase: "spec",
    generatedAt: "2026-03-14T00:00:00.000Z",
    nodes: [],
    edges: [],
    workflows: [],
    warnings: [],
    ...overrides
});
/** Builds a blueprint edge. */
export const makeEdge = (overrides = {}) => ({
    from: "node-1",
    to: "node-2",
    kind: "calls",
    required: true,
    confidence: 1,
    ...overrides
});
/** Builds a trace span. `runtime`/`provenance` are defaulted by the schema. */
export const makeSpan = (overrides = {}) => ({
    spanId: "span-1",
    traceId: "trace-1",
    name: "hello",
    status: "success",
    durationMs: 10,
    ...overrides
});
/** Builds a fully-populated execution step (every output field of the schema). */
export const makeStep = (overrides = {}) => ({
    id: "step-1",
    runId: "run-1",
    kind: "node",
    nodeId: "node-1",
    status: "passed",
    startedAt: "2026-03-14T00:00:00.000Z",
    completedAt: "2026-03-14T00:00:01.000Z",
    durationMs: 10,
    stdout: "",
    stderr: "",
    message: "ok",
    artifactIds: [],
    contractChecks: [],
    ...overrides
});
/** Builds an execution result with every collection present. */
export const makeExecutionResult = (overrides = {}) => ({
    success: true,
    stdout: "",
    stderr: "",
    exitCode: 0,
    durationMs: 20,
    steps: [],
    artifacts: [],
    testCases: [],
    testResults: [],
    ...overrides
});
//# sourceMappingURL=test-fixtures.js.map