import { describe, expect, it } from "vitest";
import { applyTraceOverlay } from "./traces.js";
import { makeGraph, makeNode, makeSpan } from "./test-fixtures.js";
/**
 * `traceState` and `traceRefs` are optional on the input-side BlueprintNode
 * type, so this narrows them for assertions.
 */
const traced = (node) => {
    expect(node).toBeDefined();
    expect(node?.traceState).toBeDefined();
    return {
        traceState: node?.traceState,
        traceRefs: node?.traceRefs
    };
};
describe("applyTraceOverlay", () => {
    it("returns a graph with no node metrics for an empty graph", () => {
        const result = applyTraceOverlay(makeGraph(), []);
        expect(result.nodes).toEqual([]);
        expect(result.edges).toEqual([]);
    });
    it("resets trace state on nodes that receive no spans", () => {
        const node = makeNode({
            id: "node-1",
            traceRefs: ["stale-span"],
            traceState: {
                status: "error",
                count: 9,
                errors: 3,
                totalDurationMs: 900,
                lastSpanIds: ["stale-span"]
            }
        });
        const result = applyTraceOverlay(makeGraph({ nodes: [node] }), []);
        expect(traced(result.nodes[0]).traceState).toEqual({
            status: "idle",
            count: 0,
            errors: 0,
            totalDurationMs: 0,
            lastSpanIds: []
        });
        expect(traced(result.nodes[0]).traceRefs).toEqual([]);
    });
    it("matches a span to a node by its blueprint node id", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "node-1", name: "hello" }), makeNode({ id: "node-2", name: "world" })]
        });
        const result = applyTraceOverlay(graph, [makeSpan({ spanId: "s1", blueprintNodeId: "node-2", status: "success", durationMs: 25 })]);
        expect(traced(result.nodes[0]).traceState.count).toBe(0);
        expect(traced(result.nodes[1]).traceState.count).toBe(1);
        expect(traced(result.nodes[1]).traceState.totalDurationMs).toBe(25);
        expect(traced(result.nodes[1]).traceRefs).toEqual(["s1"]);
    });
    it("falls back to matching a span by node name when the node id does not match", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello" })] });
        const result = applyTraceOverlay(graph, [makeSpan({ spanId: "s1", blueprintNodeId: "missing-node", name: "hello" })]);
        expect(traced(result.nodes[0]).traceState.count).toBe(1);
        expect(traced(result.nodes[0]).traceRefs).toEqual(["s1"]);
    });
    it("falls back to matching a span by path when neither id nor name match", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "node-1", name: "hello", path: "src/hello.ts" })]
        });
        const result = applyTraceOverlay(graph, [makeSpan({ spanId: "s1", blueprintNodeId: "missing", name: "nope", path: "src/hello.ts" })]);
        expect(traced(result.nodes[0]).traceState.count).toBe(1);
        expect(traced(result.nodes[0]).traceRefs).toEqual(["s1"]);
    });
    it("ignores a span that references an unknown node", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello" })] });
        const result = applyTraceOverlay(graph, [makeSpan({ spanId: "s1", blueprintNodeId: "missing-node", name: "nope", path: "src/nope.ts" })]);
        expect(result.nodes).toHaveLength(1);
        expect(traced(result.nodes[0]).traceState.count).toBe(0);
        expect(traced(result.nodes[0]).traceRefs).toEqual([]);
    });
    it("does not throw when a span references a node missing from an empty graph", () => {
        expect(() => applyTraceOverlay(makeGraph(), [makeSpan({ spanId: "s1", blueprintNodeId: "missing-node" })])).not.toThrow();
    });
    it("keeps the highest severity status when several spans hit the same node", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello" })] });
        const result = applyTraceOverlay(graph, [
            makeSpan({ spanId: "s1", blueprintNodeId: "node-1", status: "success" }),
            makeSpan({ spanId: "s2", blueprintNodeId: "node-1", status: "error" }),
            makeSpan({ spanId: "s3", blueprintNodeId: "node-1", status: "warning" })
        ]);
        expect(traced(result.nodes[0]).traceState.status).toBe("error");
    });
    it("does not downgrade a warning to a later success span", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello" })] });
        const result = applyTraceOverlay(graph, [
            makeSpan({ spanId: "s1", blueprintNodeId: "node-1", status: "warning" }),
            makeSpan({ spanId: "s2", blueprintNodeId: "node-1", status: "success" })
        ]);
        expect(traced(result.nodes[0]).traceState.status).toBe("warning");
    });
    it("counts only error spans towards the error counter", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello" })] });
        const result = applyTraceOverlay(graph, [
            makeSpan({ spanId: "s1", blueprintNodeId: "node-1", status: "success" }),
            makeSpan({ spanId: "s2", blueprintNodeId: "node-1", status: "error" }),
            makeSpan({ spanId: "s3", blueprintNodeId: "node-1", status: "success" })
        ]);
        expect(traced(result.nodes[0]).traceState.count).toBe(3);
        expect(traced(result.nodes[0]).traceState.errors).toBe(1);
    });
    it("accumulates duration across spans", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello" })] });
        const result = applyTraceOverlay(graph, [
            makeSpan({ spanId: "s1", blueprintNodeId: "node-1", durationMs: 10 }),
            makeSpan({ spanId: "s2", blueprintNodeId: "node-1", durationMs: 15 })
        ]);
        expect(traced(result.nodes[0]).traceState.totalDurationMs).toBe(25);
    });
    it("deduplicates repeated trace refs", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello" })] });
        const result = applyTraceOverlay(graph, [
            makeSpan({ spanId: "s1", blueprintNodeId: "node-1" }),
            makeSpan({ spanId: "s1", blueprintNodeId: "node-1" })
        ]);
        expect(traced(result.nodes[0]).traceRefs).toEqual(["s1"]);
        expect(traced(result.nodes[0]).traceState.count).toBe(2);
    });
    it("keeps the most recent span ids first and caps the list at five", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello" })] });
        const result = applyTraceOverlay(graph, ["s1", "s2", "s3", "s4", "s5", "s6", "s7"].map((spanId) => makeSpan({ spanId, blueprintNodeId: "node-1" })));
        expect(traced(result.nodes[0]).traceState.lastSpanIds).toEqual(["s7", "s6", "s5", "s4", "s3"]);
    });
    it("does not mutate the input graph", () => {
        const node = makeNode({ id: "node-1", name: "hello" });
        const graph = makeGraph({ nodes: [node] });
        applyTraceOverlay(graph, [makeSpan({ spanId: "s1", blueprintNodeId: "node-1" })]);
        expect(graph.nodes[0].traceRefs ?? []).toEqual([]);
        expect(graph.nodes[0].traceState).toBeUndefined();
    });
    it("preserves edges and workflows from the source graph", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "node-1", name: "hello" }), makeNode({ id: "node-2", name: "world" })],
            edges: [{ from: "node-1", to: "node-2", kind: "calls", required: true, confidence: 1 }],
            workflows: [{ name: "flow", steps: ["node-1"] }]
        });
        const result = applyTraceOverlay(graph, []);
        expect(result.edges).toEqual(graph.edges);
        expect(result.workflows).toEqual(graph.workflows);
    });
});
//# sourceMappingURL=traces.test.js.map