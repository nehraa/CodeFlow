import { describe, expect, it } from "vitest";
import { computeHeatmap } from "./heatmap.js";
import { buildFlowEdges, buildFlowNodes, indexRuntimeExecutionResult } from "./flow-view.js";
import { applyTraceOverlay } from "./traces.js";
import { deleteNodeFromGraph } from "./edit.js";
import { minimalBlueprintFixture, sampleBlueprintFixture } from "./test-fixtures.js";
describe("test-fixtures/minimal-blueprint.json", () => {
    it("loads as a blueprint graph with a single function node", () => {
        const graph = minimalBlueprintFixture();
        expect(graph.projectName).toBe("Minimal Blueprint");
        expect(graph.nodes).toHaveLength(1);
        expect(graph.nodes[0].id).toBe("node-function-1");
        expect(graph.nodes[0].kind).toBe("function");
        expect(graph.edges).toEqual([]);
    });
    it("produces an idle heatmap", () => {
        const heatmap = computeHeatmap(minimalBlueprintFixture());
        expect(heatmap.nodes).toHaveLength(1);
        expect(heatmap.nodes[0].callCount).toBe(0);
        expect(heatmap.nodes[0].heatIntensity).toBe(0);
    });
    it("produces a single flow node and no flow edges", () => {
        const graph = minimalBlueprintFixture();
        expect(buildFlowNodes(graph)).toHaveLength(1);
        expect(buildFlowEdges(graph)).toEqual([]);
    });
    it("survives a trace overlay that matches by node name", () => {
        const graph = minimalBlueprintFixture();
        const result = applyTraceOverlay(graph, [
            {
                spanId: "span-1",
                traceId: "trace-1",
                name: "hello",
                status: "success",
                durationMs: 5
            }
        ]);
        expect(result.nodes[0].traceState?.count).toBe(1);
        expect(result.nodes[0].traceRefs).toEqual(["span-1"]);
    });
    it("can be deleted without leaving dangling edges", () => {
        const result = deleteNodeFromGraph(minimalBlueprintFixture(), "node-function-1");
        expect(result.nodes).toEqual([]);
        expect(result.edges).toEqual([]);
    });
});
describe("test-fixtures/sample-blueprint.json", () => {
    it("loads a four node graph with edges and a workflow", () => {
        const graph = sampleBlueprintFixture();
        expect(graph.projectName).toBe("Test Project");
        expect(graph.nodes).toHaveLength(4);
        expect(graph.edges).toHaveLength(3);
        expect(graph.workflows).toHaveLength(1);
    });
    it("lays the nodes out in kind columns", () => {
        const nodes = buildFlowNodes(sampleBlueprintFixture());
        const columns = new Map(nodes.map((node) => [node.id, node.position.x]));
        // api -> column 1, class -> column 3, function -> column 4, module -> column 2
        expect(columns.get("node-api-1")).toBe(360);
        expect(columns.get("node-module-1")).toBe(640);
        expect(columns.get("node-class-1")).toBe(920);
        expect(columns.get("node-function-1")).toBe(1200);
    });
    it("builds one flow edge per blueprint edge", () => {
        const edges = buildFlowEdges(sampleBlueprintFixture());
        expect(edges).toHaveLength(3);
        expect(edges.map((edge) => edge.id)).toEqual([
            "imports:node-api-1:node-class-1",
            "calls:node-class-1:node-function-1",
            "imports:node-module-1:node-class-1"
        ]);
    });
    it("marks the verified node as aligned", () => {
        const nodes = buildFlowNodes(sampleBlueprintFixture());
        const verified = nodes.find((node) => node.id === "node-function-1");
        expect(verified?.data.healthState).toBe("aligned");
    });
    it("produces an idle heatmap for an untraced graph", () => {
        const heatmap = computeHeatmap(sampleBlueprintFixture());
        expect(heatmap.nodes).toHaveLength(4);
        expect(heatmap.maxCallCount).toBe(1);
        expect(heatmap.nodes.every((node) => node.heatIntensity === 0)).toBe(true);
    });
    it("indexes an empty execution result without throwing", () => {
        const index = indexRuntimeExecutionResult({
            success: true,
            stdout: "",
            stderr: "",
            exitCode: 0,
            durationMs: 0,
            steps: [],
            artifacts: [],
            testCases: [],
            testResults: []
        });
        expect(index?.stepsById).toEqual({});
        expect(index?.stepsByNodeId).toEqual({});
    });
});
//# sourceMappingURL=fixtures.test.js.map