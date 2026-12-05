import { describe, expect, it } from "vitest";
import { addEdgeToGraph, addNodeToGraph, deleteNodeFromGraph } from "./edit.js";
import { makeGraph, makeNode } from "./test-fixtures.js";
describe("addNodeToGraph", () => {
    it("adds a node to an empty graph", () => {
        const result = addNodeToGraph(makeGraph(), { kind: "function", name: "hello" });
        expect(result.nodes).toHaveLength(1);
        expect(result.nodes[0].id).toBe("function:hello");
        expect(result.nodes[0].kind).toBe("function");
        expect(result.nodes[0].name).toBe("hello");
    });
    it("derives a default summary from the kind and name", () => {
        const result = addNodeToGraph(makeGraph(), { kind: "api", name: "UserAPI" });
        expect(result.nodes[0].summary).toBe("api UserAPI");
        expect(result.nodes[0].contract.summary).toBe("api UserAPI");
    });
    it("uses an explicit summary when provided", () => {
        const result = addNodeToGraph(makeGraph(), {
            kind: "function",
            name: "hello",
            summary: "Greets the user"
        });
        expect(result.nodes[0].summary).toBe("Greets the user");
        expect(result.nodes[0].contract.summary).toBe("Greets the user");
    });
    it("slugifies the node name into the generated id", () => {
        const result = addNodeToGraph(makeGraph(), { kind: "class", name: "User Service" });
        expect(result.nodes[0].id).toBe("class:user-service");
    });
    it("strips characters that are invalid in an id", () => {
        const result = addNodeToGraph(makeGraph(), { kind: "module", name: "user_service!!" });
        expect(result.nodes[0].id).toBe("module:userservice");
    });
    it("marks the node as generated in the workbench", () => {
        const result = addNodeToGraph(makeGraph(), { kind: "function", name: "hello" });
        expect(result.nodes[0].sourceRefs).toEqual([{ kind: "generated", detail: "Added in workbench" }]);
        expect(result.nodes[0].generatedRefs).toEqual([]);
        expect(result.nodes[0].traceRefs).toEqual([]);
    });
    it("gives the node an empty contract with the summary filled in", () => {
        const result = addNodeToGraph(makeGraph(), { kind: "function", name: "hello" });
        expect(result.nodes[0].contract.responsibilities).toEqual([]);
        expect(result.nodes[0].contract.inputs).toEqual([]);
        expect(result.nodes[0].contract.outputs).toEqual([]);
        expect(result.nodes[0].contract.methods).toEqual([]);
    });
    it("appends the node after the existing nodes", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "function:existing", name: "existing" })] });
        const result = addNodeToGraph(graph, { kind: "function", name: "hello" });
        expect(result.nodes.map((node) => node.id)).toEqual(["function:existing", "function:hello"]);
    });
    it("replaces an existing node with the same generated id", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "function:hello", name: "hello", summary: "Old summary" })]
        });
        const result = addNodeToGraph(graph, { kind: "function", name: "hello", summary: "New summary" });
        expect(result.nodes).toHaveLength(1);
        expect(result.nodes[0].summary).toBe("New summary");
    });
    it("does not mutate the input graph", () => {
        const graph = makeGraph();
        addNodeToGraph(graph, { kind: "function", name: "hello" });
        expect(graph.nodes).toHaveLength(0);
    });
    it("preserves the edges and workflows of the source graph", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "node-1" })],
            edges: [{ from: "node-1", to: "node-2", kind: "calls", required: true, confidence: 1 }],
            workflows: [{ name: "flow", steps: ["node-1"] }]
        });
        const result = addNodeToGraph(graph, { kind: "function", name: "hello" });
        expect(result.edges).toEqual(graph.edges);
        expect(result.workflows).toEqual(graph.workflows);
    });
});
describe("addEdgeToGraph", () => {
    it("adds an edge between two nodes", () => {
        const result = addEdgeToGraph(makeGraph(), {
            from: "node-1",
            to: "node-2",
            kind: "calls"
        });
        expect(result.edges).toHaveLength(1);
        expect(result.edges[0]).toEqual({
            from: "node-1",
            to: "node-2",
            kind: "calls",
            label: undefined,
            required: true,
            confidence: 1
        });
    });
    it("keeps the provided label", () => {
        const result = addEdgeToGraph(makeGraph(), {
            from: "node-1",
            to: "node-2",
            kind: "calls",
            label: "invokes"
        });
        expect(result.edges[0].label).toBe("invokes");
    });
    it("deduplicates an identical edge instead of appending it twice", () => {
        const graph = makeGraph({
            edges: [{ from: "node-1", to: "node-2", kind: "calls", required: true, confidence: 1 }]
        });
        const result = addEdgeToGraph(graph, { from: "node-1", to: "node-2", kind: "calls" });
        expect(result.edges).toHaveLength(1);
    });
    it("keeps edges that differ only by kind", () => {
        const graph = makeGraph({
            edges: [{ from: "node-1", to: "node-2", kind: "calls", required: true, confidence: 1 }]
        });
        const result = addEdgeToGraph(graph, { from: "node-1", to: "node-2", kind: "imports" });
        expect(result.edges).toHaveLength(2);
    });
    it("does not mutate the input graph", () => {
        const graph = makeGraph();
        addEdgeToGraph(graph, { from: "node-1", to: "node-2", kind: "calls" });
        expect(graph.edges).toHaveLength(0);
    });
});
describe("deleteNodeFromGraph", () => {
    it("removes the node with the matching id", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "node-1" }), makeNode({ id: "node-2" })]
        });
        const result = deleteNodeFromGraph(graph, "node-1");
        expect(result.nodes.map((node) => node.id)).toEqual(["node-2"]);
    });
    it("removes the edges attached to the deleted node", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "node-1" }), makeNode({ id: "node-2" }), makeNode({ id: "node-3" })],
            edges: [
                { from: "node-1", to: "node-2", kind: "calls", required: true, confidence: 1 },
                { from: "node-2", to: "node-3", kind: "calls", required: true, confidence: 1 }
            ]
        });
        const result = deleteNodeFromGraph(graph, "node-1");
        expect(result.edges).toHaveLength(1);
        expect(result.edges[0].from).toBe("node-2");
        expect(result.edges[0].to).toBe("node-3");
    });
    it("removes edges that point at the deleted node", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "node-1" }), makeNode({ id: "node-2" })],
            edges: [{ from: "node-2", to: "node-1", kind: "calls", required: true, confidence: 1 }]
        });
        const result = deleteNodeFromGraph(graph, "node-1");
        expect(result.edges).toHaveLength(0);
    });
    it("is a no-op when the node does not exist", () => {
        const graph = makeGraph({
            nodes: [makeNode({ id: "node-1" })],
            edges: [{ from: "node-1", to: "node-2", kind: "calls", required: true, confidence: 1 }]
        });
        const result = deleteNodeFromGraph(graph, "missing-node");
        expect(result.nodes).toHaveLength(1);
        expect(result.edges).toHaveLength(1);
    });
    it("handles an empty graph without throwing", () => {
        expect(() => deleteNodeFromGraph(makeGraph(), "node-1")).not.toThrow();
        expect(deleteNodeFromGraph(makeGraph(), "node-1").nodes).toEqual([]);
    });
    it("does not mutate the input graph", () => {
        const graph = makeGraph({ nodes: [makeNode({ id: "node-1" })] });
        deleteNodeFromGraph(graph, "node-1");
        expect(graph.nodes).toHaveLength(1);
    });
});
//# sourceMappingURL=edit.test.js.map