import type { BlueprintEdge, BlueprintGraph, BlueprintNode, BlueprintNodeKind, CodeContract, ContractField, DesignCall, MethodSpec, SourceRef } from "@abhinav2203/codeflow-core/schema";
export declare const slugify: (value: string) => string;
export declare const createNodeId: (kind: BlueprintNodeKind, name: string, _pathHint?: string) => string;
export declare const mergeStringLists: (...collections: string[][]) => string[];
export declare const mergeFields: (...collections: ContractField[][]) => ContractField[];
export declare const mergeSourceRefs: (...collections: SourceRef[][]) => SourceRef[];
export declare const mergeDesignCalls: (...collections: DesignCall[][]) => DesignCall[];
export declare const mergeMethodSpecs: (...collections: MethodSpec[][]) => MethodSpec[];
/**
 * Shape accepted by the merge helpers.
 *
 * `@abhinav2203/codeflow-core` >= 1.1.6 declares the contract array fields with
 * zod defaults, so `BlueprintNode["contract"]` (the schema *input* type) marks
 * `attributes`, `methods`, `notes`, ... as optional, while `CodeContract` (the
 * schema *output* type) keeps them required. Accept the looser input shape and
 * normalise the missing arrays below.
 */
type MergeableContract = BlueprintNode["contract"];
export declare const mergeContracts: (...contracts: MergeableContract[]) => CodeContract;
export declare const createNode: (input: Omit<BlueprintNode, "generatedRefs" | "traceRefs" | "traceState" | "status" | "specDraft" | "implementationDraft" | "lastVerification"> & Partial<Pick<BlueprintNode, "generatedRefs" | "traceRefs" | "traceState" | "status" | "specDraft" | "implementationDraft" | "lastVerification">>) => BlueprintNode;
export declare const dedupeEdges: (edges: BlueprintEdge[]) => BlueprintEdge[];
export declare const withSpecDrafts: (graph: BlueprintGraph) => BlueprintGraph;
export {};
//# sourceMappingURL=utils.d.ts.map