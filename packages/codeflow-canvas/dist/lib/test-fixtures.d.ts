import type { BlueprintEdge, BlueprintGraph, BlueprintNode, ExecutionStep, RuntimeExecutionResult, TraceSpan } from "@abhinav2203/codeflow-core/schema";
/** Absolute path to the package's `test-fixtures/` directory. */
export declare const FIXTURES_DIR: string;
/** Smallest valid blueprint: a single `function` node with no edges. */
export declare const minimalBlueprintFixture: () => BlueprintGraph;
/** Realistic blueprint: api -> class -> function plus a module, with edges and a workflow. */
export declare const sampleBlueprintFixture: () => BlueprintGraph;
/** Builds a minimal but schema-shaped blueprint node. */
export declare const makeNode: (overrides?: Partial<BlueprintNode>) => BlueprintNode;
/** Builds an empty blueprint that individual tests can populate. */
export declare const makeGraph: (overrides?: Partial<BlueprintGraph>) => BlueprintGraph;
/** Builds a blueprint edge. */
export declare const makeEdge: (overrides?: Partial<BlueprintEdge>) => BlueprintEdge;
/** Builds a trace span. `runtime`/`provenance` are defaulted by the schema. */
export declare const makeSpan: (overrides?: Partial<TraceSpan>) => TraceSpan;
/** Builds a fully-populated execution step (every output field of the schema). */
export declare const makeStep: (overrides?: Partial<ExecutionStep>) => ExecutionStep;
/** Builds an execution result with every collection present. */
export declare const makeExecutionResult: (overrides?: Partial<RuntimeExecutionResult>) => RuntimeExecutionResult;
//# sourceMappingURL=test-fixtures.d.ts.map