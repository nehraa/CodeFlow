import { describe, expect, it } from "vitest";
import { buildDetailFlow, buildExecutionProjection, buildFlowEdges, buildFlowNodes, buildGhostFlowNodes, indexRuntimeExecutionResult } from "./flow-view.js";
import { computeHeatmap } from "./heatmap.js";
import { makeEdge, makeExecutionResult, makeGraph, makeNode, makeStep } from "./test-fixtures.js";
const dataOf = (node) => node.data;
describe("indexRuntimeExecutionResult", () => {
    it("returns null when there is no execution result", () => {
        expect(indexRuntimeExecutionResult(undefined)).toBeNull();
        expect(indexRuntimeExecutionResult(null)).toBeNull();
    });
    it("indexes steps by id, by node and by edge", () => {
        const index = indexRuntimeExecutionResult(makeExecutionResult({
            runId: "run-1",
            entryNodeId: "node-1",
            steps: [
                makeStep({ id: "s1", nodeId: "node-1", edgeId: "calls:node-1:node-2" }),
                makeStep({ id: "s2", nodeId: "node-2" })
            ]
        }));
        expect(index).not.toBeNull();
        expect(index?.runId).toBe("run-1");
        expect(index?.entryNodeId).toBe("node-1");
        expect(Object.keys(index?.stepsById ?? {})).toEqual(["s1", "s2"]);
        expect(Object.keys(index?.stepsByNodeId ?? {})).toEqual(["node-1", "node-2"]);
        expect(Object.keys(index?.stepsByEdgeId ?? {})).toEqual(["calls:node-1:node-2"]);
    });
    it("does not index steps without an edge id under an edge key", () => {
        const index = indexRuntimeExecutionResult(makeExecutionResult({ steps: [makeStep({ id: "s1", nodeId: "node-1" })] }));
        expect(Object.keys(index?.stepsByEdgeId ?? {})).toEqual([]);
    });
    it("indexes artifacts by id", () => {
        const index = indexRuntimeExecutionResult(makeExecutionResult({
            artifacts: [{ id: "a1", sourceNodeId: "node-1", preview: "{}" }]
        }));
        expect(Object.keys(index?.artifactsById ?? {})).toEqual(["a1"]);
    });
    it("indexes test results under the node that owns the test case", () => {
        const index = indexRuntimeExecutionResult(makeExecutionResult({
            testCases: [
                {
                    id: "tc1",
                    nodeId: "node-1",
                    title: "case",
                    kind: "happy-path",
                    input: "1",
                    expectation: "pass",
                    notes: []
                }
            ],
            testResults: [
                { caseId: "tc1", title: "case", kind: "happy-path", status: "passed", message: "ok", stepIds: [] }
            ]
        }));
        expect(Object.keys(index?.testCasesByNodeId ?? {})).toEqual(["node-1"]);
        expect(Object.keys(index?.testResultsByNodeId ?? {})).toEqual(["node-1"]);
    });
    it("drops test results whose test case is unknown", () => {
        const index = indexRuntimeExecutionResult(makeExecutionResult({
            testResults: [
                { caseId: "missing", title: "orphan", kind: "happy-path", status: "failed", message: "x", stepIds: [] }
            ]
        }));
        expect(Object.keys(index?.testResultsByNodeId ?? {})).toEqual([]);
    });
});
describe("buildExecutionProjection", () => {
    it("returns null without an execution result", () => {
        expect(buildExecutionProjection(makeGraph())).toBeNull();
        expect(buildExecutionProjection(makeGraph(), null)).toBeNull();
    });
    it("projects a direct node state from its own step", () => {
        const projection = buildExecutionProjection(makeGraph({ nodes: [makeNode({ id: "node-1" })] }), makeExecutionResult({
            runId: "run-1",
            steps: [makeStep({ id: "s1", nodeId: "node-1", status: "passed", durationMs: 12 })]
        }));
        expect(projection?.nodeStates["node-1"]?.status).toBe("passed");
        expect(projection?.nodeStates["node-1"]?.source).toBe("direct");
        expect(projection?.nodeStates["node-1"]?.stepId).toBe("s1");
        expect(projection?.nodeStates["node-1"]?.durationMs).toBe(12);
    });
    it("leaves nodes without steps out of the projection", () => {
        const projection = buildExecutionProjection(makeGraph({ nodes: [makeNode({ id: "node-1" }), makeNode({ id: "node-2" })] }), makeExecutionResult({ steps: [makeStep({ id: "s1", nodeId: "node-1" })] }));
        expect(Object.keys(projection?.nodeStates ?? {})).toEqual(["node-1"]);
    });
    it("aggregates a child node's step onto its owner", () => {
        const projection = buildExecutionProjection(makeGraph({
            nodes: [makeNode({ id: "parent" }), makeNode({ id: "kid", ownerId: "parent" })]
        }), makeExecutionResult({
            steps: [makeStep({ id: "s1", nodeId: "kid", status: "failed" })]
        }));
        expect(projection?.nodeStates["parent"]?.status).toBe("failed");
        expect(projection?.nodeStates["kid"]?.status).toBe("failed");
    });
    it("uses the most severe status when several steps hit the same node", () => {
        const projection = buildExecutionProjection(makeGraph({ nodes: [makeNode({ id: "node-1" })] }), makeExecutionResult({
            steps: [
                makeStep({ id: "s1", nodeId: "node-1", status: "passed" }),
                makeStep({ id: "s2", nodeId: "node-1", status: "failed" }),
                makeStep({ id: "s3", nodeId: "node-1", status: "warning" })
            ]
        }));
        expect(projection?.nodeStates["node-1"]?.status).toBe("failed");
    });
    it("aggregates multiple steps for one node into a single state", () => {
        const projection = buildExecutionProjection(makeGraph({ nodes: [makeNode({ id: "node-1" })] }), makeExecutionResult({
            steps: [
                makeStep({ id: "s1", nodeId: "node-1", durationMs: 5 }),
                makeStep({ id: "s2", nodeId: "node-1", durationMs: 7 })
            ]
        }));
        expect(projection?.nodeStates["node-1"]?.stepCount).toBe(2);
        expect(projection?.nodeStates["node-1"]?.durationMs).toBe(12);
    });
    it("keys edge states by kind, source and target", () => {
        const projection = buildExecutionProjection(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" })],
            edges: [makeEdge({ from: "a", to: "b", kind: "calls" })]
        }), makeExecutionResult({
            steps: [makeStep({ id: "s1", nodeId: "a", edgeId: "calls:a:b", status: "passed" })]
        }));
        expect(Object.keys(projection?.edgeStates ?? {})).toEqual(["calls:a:b"]);
        expect(projection?.edgeStates["calls:a:b"]?.source).toBe("direct");
    });
    it("infers an edge state from its endpoints when no edge step exists", () => {
        const projection = buildExecutionProjection(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" })],
            edges: [makeEdge({ from: "a", to: "b", kind: "calls" })]
        }), makeExecutionResult({ steps: [makeStep({ id: "s1", nodeId: "a", status: "passed" })] }));
        const state = projection?.edgeStates["calls:a:b"];
        expect(state?.source).toBe("inferred");
        expect(state?.status).toBe("passed");
        expect(state?.kind).toBe("edge");
    });
    it("does not create an edge state when neither endpoint has a state", () => {
        const projection = buildExecutionProjection(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" })],
            edges: [makeEdge({ from: "a", to: "b", kind: "calls" })]
        }), makeExecutionResult({ steps: [makeStep({ id: "s1", nodeId: "other" })] }));
        expect(projection?.edgeStates["calls:a:b"]).toBeUndefined();
    });
});
describe("buildFlowNodes", () => {
    it("returns an empty array for an empty graph", () => {
        expect(buildFlowNodes(makeGraph())).toEqual([]);
    });
    it("maps node identity and summary into the flow node data", () => {
        const nodes = buildFlowNodes(makeGraph({ nodes: [makeNode({ id: "node-1", name: "hello", summary: "Say hello" })] }));
        expect(nodes).toHaveLength(1);
        expect(nodes[0].id).toBe("node-1");
        expect(dataOf(nodes[0]).label).toBe("hello");
        expect(dataOf(nodes[0]).summary).toBe("Say hello");
        expect(dataOf(nodes[0]).kind).toBe("function");
    });
    it("marks the selected node", () => {
        const nodes = buildFlowNodes(makeGraph({ nodes: [makeNode({ id: "node-1" }), makeNode({ id: "node-2" })] }), "node-2");
        expect(dataOf(nodes[0]).selected).toBe(false);
        expect(dataOf(nodes[1]).selected).toBe(true);
    });
    it("marks nodes that belong to the active batch", () => {
        const nodes = buildFlowNodes(makeGraph({ nodes: [makeNode({ id: "node-1" }), makeNode({ id: "node-2" })] }), undefined, undefined, ["node-2"]);
        expect(dataOf(nodes[0]).isActiveBatch).toBe(false);
        expect(dataOf(nodes[1]).isActiveBatch).toBe(true);
        expect(nodes[1].className).toContain("node-batch-focus");
    });
    it("lays nodes out in columns by kind", () => {
        const nodes = buildFlowNodes(makeGraph({
            nodes: [
                makeNode({ id: "fn", kind: "function" }),
                makeNode({ id: "mod", kind: "module" }),
                makeNode({ id: "api", kind: "api" })
            ]
        }));
        const byId = new Map(nodes.map((node) => [node.id, node]));
        // api -> column 1, module -> column 2, function -> column 4
        expect(byId.get("api")?.position.x).toBe(360);
        expect(byId.get("mod")?.position.x).toBe(640);
        expect(byId.get("fn")?.position.x).toBe(1200);
    });
    it("stacks nodes of the same kind in rows", () => {
        const nodes = buildFlowNodes(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" }), makeNode({ id: "c" })]
        }));
        expect(nodes.map((node) => node.position.y)).toEqual([80, 260, 440]);
    });
    it("reports an aligned health state for verified and connected nodes", () => {
        const nodes = buildFlowNodes(makeGraph({
            nodes: [
                makeNode({ id: "v", status: "verified" }),
                makeNode({ id: "c", status: "connected" })
            ]
        }));
        expect(dataOf(nodes[0]).healthState).toBe("aligned");
        expect(dataOf(nodes[1]).healthState).toBe("aligned");
    });
    it("reports a drift health state for implemented nodes and drafts", () => {
        const nodes = buildFlowNodes(makeGraph({
            nodes: [
                makeNode({ id: "i", status: "implemented" }),
                makeNode({ id: "d", implementationDraft: "code" })
            ]
        }));
        expect(dataOf(nodes[0]).healthState).toBe("drift");
        expect(dataOf(nodes[1]).healthState).toBe("drift");
    });
    it("reports a heal health state for an errored trace or a failed verification", () => {
        const nodes = buildFlowNodes(makeGraph({
            nodes: [
                makeNode({
                    id: "err",
                    traceState: { status: "error", count: 1, errors: 1, totalDurationMs: 5, lastSpanIds: [] }
                }),
                makeNode({
                    id: "vf",
                    lastVerification: { verifiedAt: "2026-03-14T00:00:00.000Z", status: "failure", stdout: "", stderr: "" }
                })
            ]
        }));
        expect(dataOf(nodes[0]).healthState).toBe("heal");
        expect(dataOf(nodes[1]).healthState).toBe("heal");
    });
    it("marks a spec-only node without any references as a ghost", () => {
        const nodes = buildFlowNodes(makeGraph({
            nodes: [makeNode({ id: "g", sourceRefs: [], generatedRefs: [], traceRefs: [], status: "spec_only" })]
        }));
        expect(dataOf(nodes[0]).healthState).toBe("ghost");
        expect(dataOf(nodes[0]).isGhost).toBe(true);
        expect(nodes[0].className).toContain("node-ghost");
    });
    it("forces the heal health state for drifted node ids", () => {
        const nodes = buildFlowNodes(makeGraph({ nodes: [makeNode({ id: "node-1", status: "verified" })] }), undefined, undefined, undefined, ["node-1"]);
        expect(dataOf(nodes[0]).healthState).toBe("heal");
        expect(nodes[0].className).toContain("node-drift-shake");
    });
    it("attaches the execution state when an execution result is supplied", () => {
        const nodes = buildFlowNodes(makeGraph({ nodes: [makeNode({ id: "node-1" })] }), undefined, undefined, undefined, undefined, makeExecutionResult({ steps: [makeStep({ id: "s1", nodeId: "node-1", status: "failed" })] }));
        expect(dataOf(nodes[0]).execution?.status).toBe("failed");
        expect(nodes[0].className).toContain("execution-status-failed");
    });
    it("adds a hot pulse class when the heat intensity exceeds 0.66", () => {
        const graph = makeGraph({
            nodes: [
                makeNode({
                    id: "hot",
                    traceState: { status: "error", count: 4, errors: 4, totalDurationMs: 400, lastSpanIds: [] }
                }),
                makeNode({
                    id: "cold",
                    traceState: { status: "idle", count: 1, errors: 0, totalDurationMs: 1, lastSpanIds: [] }
                })
            ]
        });
        const nodes = buildFlowNodes(graph, undefined, computeHeatmap(graph));
        const hot = nodes.find((node) => node.id === "hot");
        const cold = nodes.find((node) => node.id === "cold");
        expect(hot?.className).toContain("node-pulse-hot");
        expect(hot?.style?.outline).toContain("rgba(239,68,68");
        expect(cold?.className).not.toContain("node-pulse-hot");
    });
});
describe("buildFlowEdges", () => {
    it("returns an empty array for a graph without edges", () => {
        expect(buildFlowEdges(makeGraph())).toEqual([]);
    });
    it("builds an edge id from kind, source and target", () => {
        const edges = buildFlowEdges(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" })],
            edges: [makeEdge({ from: "a", to: "b", kind: "calls" })]
        }));
        expect(edges[0].id).toBe("calls:a:b");
        expect(edges[0].source).toBe("a");
        expect(edges[0].target).toBe("b");
    });
    it("falls back to the edge kind when there is no label", () => {
        const edges = buildFlowEdges(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" })],
            edges: [makeEdge({ from: "a", to: "b", kind: "imports" })]
        }));
        expect(edges[0].label).toBe("imports");
    });
    it("animates and highlights edges touching the active batch", () => {
        const edges = buildFlowEdges(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" })],
            edges: [makeEdge({ from: "a", to: "b", kind: "calls" })]
        }), ["a"]);
        expect(edges[0].animated).toBe(true);
        expect(edges[0].className).toBe("edge-flow-active");
    });
    it("leaves inactive edges unanimated", () => {
        const edges = buildFlowEdges(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" })],
            edges: [makeEdge({ from: "a", to: "b", kind: "calls" })]
        }));
        expect(edges[0].animated).toBe(false);
        expect(edges[0].className).toBe("edge-flow-idle");
    });
    it("applies the execution status class and stroke to an edge", () => {
        const edges = buildFlowEdges(makeGraph({
            nodes: [makeNode({ id: "a" }), makeNode({ id: "b" })],
            edges: [makeEdge({ from: "a", to: "b", kind: "calls" })]
        }), undefined, makeExecutionResult({
            steps: [makeStep({ id: "s1", nodeId: "a", edgeId: "calls:a:b", status: "failed" })]
        }));
        expect(edges[0].className).toBe("edge-flow-failed");
        expect(edges[0].style?.stroke).toBe("rgba(239, 68, 68, 0.92)");
    });
});
describe("buildGhostFlowNodes", () => {
    const ghost = {
        id: "ghost-1",
        kind: "module",
        name: "Ghost Module",
        summary: "A missing module",
        reason: "referenced but never declared"
    };
    it("returns an empty array when there are no ghost nodes", () => {
        expect(buildGhostFlowNodes([], [])).toEqual([]);
    });
    it("marks the node as a ghost and keeps the reason", () => {
        const nodes = buildGhostFlowNodes([ghost], []);
        expect(nodes[0].id).toBe("ghost-1");
        expect(dataOf(nodes[0]).isGhost).toBe(true);
        expect(dataOf(nodes[0]).ghost).toBe(true);
        expect(dataOf(nodes[0]).ghostReason).toBe("referenced but never declared");
        expect(dataOf(nodes[0]).healthState).toBe("ghost");
    });
    it("places ghost nodes to the right of the existing nodes", () => {
        const existing = buildFlowNodes(makeGraph({ nodes: [makeNode({ id: "a" })] }));
        const nodes = buildGhostFlowNodes([ghost], existing);
        expect(nodes[0].position.x).toBeGreaterThan(existing[0].position.x);
    });
    it("stacks multiple ghost nodes vertically", () => {
        const nodes = buildGhostFlowNodes([ghost, { ...ghost, id: "ghost-2", name: "Second" }], []);
        expect(nodes[0].position.y).toBe(80);
        expect(nodes[1].position.y).toBe(260);
    });
});
describe("buildDetailFlow", () => {
    const richNode = (overrides = {}) => makeNode({
        id: "root",
        name: "RootService",
        kind: "class",
        ...overrides,
        contract: {
            summary: "Root contract",
            responsibilities: ["do the thing"],
            inputs: [{ name: "id", type: "string", description: "the id" }],
            outputs: [{ name: "out", type: "string" }],
            attributes: [{ name: "count", type: "number" }],
            methods: [
                {
                    name: "run",
                    summary: "Run it",
                    inputs: [],
                    outputs: [],
                    sideEffects: [],
                    calls: []
                }
            ],
            dependencies: ["dep-1"],
            calls: [{ target: "other" }],
            errors: ["BoomError"],
            sideEffects: ["writes db"],
            notes: ["a note"]
        }
    });
    it("returns null when the root node does not exist", () => {
        expect(buildDetailFlow(makeGraph({ nodes: [richNode()] }), "missing")).toBeNull();
    });
    it("builds a root item for the requested node", () => {
        const detail = buildDetailFlow(makeGraph({ nodes: [richNode()] }), "root");
        expect(detail).not.toBeNull();
        expect(detail?.items[0].id).toBe("detail:root:root");
        expect(detail?.items[0].kind).toBe("root");
        expect(detail?.items[0].label).toBe("RootService");
    });
    it("creates satellite items for each contract section", () => {
        const detail = buildDetailFlow(makeGraph({ nodes: [richNode()] }), "root");
        const kinds = detail?.items.map((item) => item.kind) ?? [];
        expect(kinds).toContain("attribute");
        expect(kinds).toContain("input");
        expect(kinds).toContain("output");
        expect(kinds).toContain("dependency");
        expect(kinds).toContain("call");
        expect(kinds).toContain("error");
        expect(kinds).toContain("side-effect");
        expect(kinds).toContain("note");
    });
    it("adds an item for each owned child node and connects it", () => {
        const detail = buildDetailFlow(makeGraph({
            nodes: [richNode(), makeNode({ id: "kid", ownerId: "root" })]
        }), "root");
        expect(detail?.items.some((item) => item.kind === "blueprint-node")).toBe(true);
        expect(detail?.edges.some((edge) => edge.label === "contains")).toBe(true);
    });
    it("exposes method items when the root has no owned child nodes", () => {
        const detail = buildDetailFlow(makeGraph({ nodes: [richNode()] }), "root");
        const method = detail?.items.find((item) => item.kind === "method");
        expect(method).toBeDefined();
        expect(method?.label).toBe("run");
    });
    it("omits method items when owned child nodes exist", () => {
        const detail = buildDetailFlow(makeGraph({
            nodes: [richNode(), makeNode({ id: "kid", ownerId: "root" })]
        }), "root");
        expect(detail?.items.some((item) => item.kind === "method")).toBe(false);
    });
    it("builds a react-flow node for every detail item", () => {
        const detail = buildDetailFlow(makeGraph({ nodes: [richNode()] }), "root");
        expect(detail?.nodes).toHaveLength(detail?.items.length ?? 0);
        expect(detail?.nodes[0].id).toBe(detail?.items[0].id);
    });
});
//# sourceMappingURL=flow-view.test.js.map