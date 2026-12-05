import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parsePrd } from "./prd.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = path.resolve(__dirname, "../test-fixtures");
describe("parsePrd", () => {
    it("extracts typed nodes and workflows from structured markdown", () => {
        const result = parsePrd(`
# Frontend
- Screen: Workspace

## Backend API
- POST /api/blueprint

## Workflows
- Workspace -> POST /api/blueprint
`);
        expect(result.nodes.some((node) => node.kind === "ui-screen" && node.name === "Workspace")).toBe(true);
        expect(result.nodes.some((node) => node.kind === "api" && node.name === "POST /api/blueprint")).toBe(true);
        expect(result.workflows).toHaveLength(1);
        expect(result.edges).toHaveLength(1);
    });
    it("warns on ambiguous items instead of inventing nodes", () => {
        const result = parsePrd(`
# Notes
- We should make this nice
`);
        expect(result.nodes).toHaveLength(0);
        expect(result.warnings[0]).toContain("Skipped ambiguous PRD item");
    });
    it("handles API paths with function signatures containing commas", () => {
        const result = parsePrd(`
# API
- POST /api/users/create(name: string, email: string)
`);
        const apiNode = result.nodes.find((node) => node.kind === "api");
        expect(apiNode?.name).toBe("POST /api/users/create");
    });
    it("skips fenced code blocks so mermaid diagrams do not become nodes", () => {
        const result = parsePrd(`
# Routing

## API Endpoints

- api: POST /api/route

## Trade-offs

\`\`\`mermaid
graph LR
    A[1 hop] -->|low latency| L1[~50ms RTT]
    B[2 hops default] -->|balanced| L2[~100ms RTT]
\`\`\`

## Modules

- module: RelayNode
`);
        expect(result.nodes.map((node) => node.id)).toEqual([
            "api:post-api-route",
            "module:relaynode"
        ]);
        expect(result.edges).toHaveLength(0);
        expect(result.warnings).toHaveLength(0);
        expect(result.nodes.some((node) => node.id.startsWith("module:a-1-hop"))).toBe(false);
    });
    it("skips fenced code blocks written with tildes", () => {
        const result = parsePrd(`
# Routing

~~~mermaid
graph LR
    A[1 hop] --> L1[~50ms RTT]
~~~

- api: POST /api/route
`);
        expect(result.nodes.map((node) => node.id)).toEqual(["api:post-api-route"]);
        expect(result.warnings).toHaveLength(0);
    });
    it("treats an unclosed fence as suppressing the rest of the document", () => {
        const result = parsePrd(`
# Routing

- api: POST /api/route

\`\`\`mermaid
graph LR
    A[1 hop] --> L1[~50ms RTT]

## Modules

- module: RelayNode
`);
        expect(result.nodes.map((node) => node.id)).toEqual(["api:post-api-route"]);
        expect(result.edges).toHaveLength(0);
        expect(result.warnings).toHaveLength(0);
    });
    it("links a workflow step to the existing function node instead of duplicating it", () => {
        const result = parsePrd(`
# Auth

## Functions

- function validateToken(token: string): boolean

## Workflow

- validateToken -> grantAccess
`);
        const functionNode = result.nodes.find((node) => node.kind === "function");
        expect(functionNode).toBeDefined();
        expect(result.nodes.filter((node) => node.kind === "module")).toHaveLength(1);
        expect(result.nodes.some((node) => node.id === "module:validatetoken")).toBe(false);
        expect(result.edges).toHaveLength(1);
        expect(result.edges[0].from).toBe(functionNode?.id);
        expect(result.edges[0].to).toBe("module:grantaccess");
    });
    it("does not duplicate a function node referenced by a workflow step", () => {
        const result = parsePrd(`
# Auth

## Functions

- function validateToken(token: string): boolean

## Workflow

- validateToken -> grantAccess
`);
        // The function node plus the genuinely unknown `grantAccess` step - and
        // nothing else. `module:validatetoken` must not exist.
        expect(result.nodes).toHaveLength(2);
        expect(result.nodes.map((node) => node.id)).toEqual([
            "function:function-validatetoken-token-string-boolean",
            "module:grantaccess"
        ]);
        expect(result.edges).toHaveLength(1);
        expect(result.edges[0].from).toBe("function:function-validatetoken-token-string-boolean");
        expect(result.edges[0].to).toBe("module:grantaccess");
    });
    it("does not turn mermaid arrows into workflow nodes or edges", () => {
        const result = parsePrd(`
# Routing

## API Endpoints

- api: POST /api/route

## Trade-offs

\`\`\`mermaid
graph LR
    A[1 hop] -->|low latency| L1[~50ms RTT]
    B[2 hops default] -->|balanced| L2[~100ms RTT]
\`\`\`
`);
        // `A -->|low latency| L1` looks like a workflow step to the arrow splitter,
        // but it lives inside a code fence and must be ignored entirely.
        expect(result.nodes).toHaveLength(1);
        expect(result.nodes[0].id).toBe("api:post-api-route");
        expect(result.edges).toHaveLength(0);
        expect(result.workflows).toHaveLength(0);
        expect(result.warnings).toHaveLength(0);
    });
    it("yields no nodes and no edges for a real requirement file containing a mermaid diagram", () => {
        const prdText = readFileSync(path.join(FIXTURES_DIR, "lib-mix/01-configurable-routing.md"), "utf8");
        const result = parsePrd(prdText);
        // This file used to yield 8 bogus `module:` nodes and 4 edges, all of them
        // fragments of the mermaid diagram in its "Trade-offs" section.
        expect(result.nodes).toHaveLength(0);
        expect(result.edges).toHaveLength(0);
        expect(result.workflows).toHaveLength(0);
        expect(result.warnings.some((warning) => warning.includes("```"))).toBe(false);
        expect(result.warnings.some((warning) => warning.includes("-->"))).toBe(false);
    });
    it("still creates a module node for a workflow step that is genuinely unknown", () => {
        const result = parsePrd(`
# Auth

## Functions

- function validateToken(token: string): boolean

## Workflow

- validateToken -> totallyUnknownStep
`);
        expect(result.nodes.some((node) => node.id === "module:totallyunknownstep")).toBe(true);
        expect(result.edges).toHaveLength(1);
        expect(result.edges[0].to).toBe("module:totallyunknownstep");
    });
    it("parses a clean PRD without warnings and with a single workflow edge", () => {
        const result = parsePrd(`
# Auth

## API Endpoints

- api: POST /auth/login

## Functions

- function validateToken(token: string): boolean

## Workflow

- login -> validateToken
`);
        expect(result.warnings).toHaveLength(0);
        expect(result.edges).toHaveLength(1);
        expect(result.workflows).toHaveLength(1);
        // The declared api and function nodes, plus a module node for the `login`
        // step, which names nothing in the document.
        expect(result.nodes.map((node) => node.id)).toEqual([
            "api:post-auth-login",
            "function:function-validatetoken-token-string-boolean",
            "module:login"
        ]);
        // The workflow links to the real function node.
        expect(result.edges[0].from).toBe("module:login");
        expect(result.edges[0].to).toBe("function:function-validatetoken-token-string-boolean");
        expect(result.nodes.some((node) => node.id === "module:validatetoken")).toBe(false);
    });
    it("leaves the node count of a clean PRD unchanged when no workflow step collides", () => {
        const result = parsePrd(`
# Auth

## API Endpoints

- api: POST /auth/login

## Functions

- function validateToken(token: string): boolean

## Screens

- screen: Login

## Workflow

- submit -> confirm
`);
        // Nothing here collides with a declared node, so every step still becomes
        // its own module node and the declared nodes are all preserved.
        expect(result.nodes.map((node) => node.id)).toEqual([
            "api:post-auth-login",
            "function:function-validatetoken-token-string-boolean",
            "ui-screen:login",
            "module:submit",
            "module:confirm"
        ]);
        expect(result.edges).toHaveLength(1);
        expect(result.warnings).toHaveLength(0);
    });
});
//# sourceMappingURL=prd.test.js.map