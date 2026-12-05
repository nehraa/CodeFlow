import { z } from "zod";
export declare const architectureStyleSchema: z.ZodEnum<["monolith", "microservices", "serverless"]>;
export type ArchitectureStyle = z.infer<typeof architectureStyleSchema>;
export declare const nodeKindSchema: z.ZodEnum<["module", "api", "class", "function", "ui-screen"]>;
export type BlueprintNodeKind = z.infer<typeof nodeKindSchema>;
export declare const edgeKindSchema: z.ZodEnum<["imports", "calls", "inherits", "renders", "emits", "consumes", "reads-state", "writes-state"]>;
export type BlueprintEdgeKind = z.infer<typeof edgeKindSchema>;
export declare const nodeStatusSchema: z.ZodEnum<["spec_only", "implemented", "verified", "connected"]>;
export type NodeStatus = z.infer<typeof nodeStatusSchema>;
export declare const outputProvenanceSchema: z.ZodEnum<["deterministic", "ai", "heuristic", "simulated", "observed"]>;
export type OutputProvenance = z.infer<typeof outputProvenanceSchema>;
export declare const featureMaturitySchema: z.ZodEnum<["production", "preview", "experimental", "scaffold"]>;
export type FeatureMaturity = z.infer<typeof featureMaturitySchema>;
export declare const contractFieldSchema: z.ZodObject<{
    name: z.ZodString;
    type: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: string;
    name: string;
    description?: string | undefined;
}, {
    type: string;
    name: string;
    description?: string | undefined;
}>;
export type ContractField = z.infer<typeof contractFieldSchema>;
export declare const methodSpecSchema: z.ZodObject<{
    name: z.ZodString;
    signature: z.ZodOptional<z.ZodString>;
    summary: z.ZodString;
    inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: string;
        name: string;
        description?: string | undefined;
    }, {
        type: string;
        name: string;
        description?: string | undefined;
    }>, "many">>;
    outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: string;
        name: string;
        description?: string | undefined;
    }, {
        type: string;
        name: string;
        description?: string | undefined;
    }>, "many">>;
    sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
        target: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        target: string;
    }, {
        target: string;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    calls: {
        target: string;
    }[];
    name: string;
    summary: string;
    inputs: {
        type: string;
        name: string;
        description?: string | undefined;
    }[];
    outputs: {
        type: string;
        name: string;
        description?: string | undefined;
    }[];
    sideEffects: string[];
    signature?: string | undefined;
}, {
    name: string;
    summary: string;
    calls?: {
        target: string;
    }[] | undefined;
    signature?: string | undefined;
    inputs?: {
        type: string;
        name: string;
        description?: string | undefined;
    }[] | undefined;
    outputs?: {
        type: string;
        name: string;
        description?: string | undefined;
    }[] | undefined;
    sideEffects?: string[] | undefined;
}>;
export type MethodSpec = z.infer<typeof methodSpecSchema>;
export declare const codeContractSchema: z.ZodObject<{
    summary: z.ZodString;
    responsibilities: z.ZodArray<z.ZodString, "many">;
    inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: string;
        name: string;
        description?: string | undefined;
    }, {
        type: string;
        name: string;
        description?: string | undefined;
    }>, "many">>;
    outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: string;
        name: string;
        description?: string | undefined;
    }, {
        type: string;
        name: string;
        description?: string | undefined;
    }>, "many">>;
    attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: string;
        name: string;
        description?: string | undefined;
    }, {
        type: string;
        name: string;
        description?: string | undefined;
    }>, "many">>;
    methods: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        signature: z.ZodOptional<z.ZodString>;
        summary: z.ZodString;
        inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type: string;
            name: string;
            description?: string | undefined;
        }, {
            type: string;
            name: string;
            description?: string | undefined;
        }>, "many">>;
        outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type: string;
            name: string;
            description?: string | undefined;
        }, {
            type: string;
            name: string;
            description?: string | undefined;
        }>, "many">>;
        sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
            target: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            target: string;
        }, {
            target: string;
        }>, "many">>;
    }, "strip", z.ZodTypeAny, {
        calls: {
            target: string;
        }[];
        name: string;
        summary: string;
        inputs: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        outputs: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        sideEffects: string[];
        signature?: string | undefined;
    }, {
        name: string;
        summary: string;
        calls?: {
            target: string;
        }[] | undefined;
        signature?: string | undefined;
        inputs?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        outputs?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        sideEffects?: string[] | undefined;
    }>, "many">>;
    sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    errors: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    dependencies: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
        target: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        target: string;
    }, {
        target: string;
    }>, "many">>;
    uiAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    backendAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    notes: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    calls: {
        target: string;
    }[];
    summary: string;
    inputs: {
        type: string;
        name: string;
        description?: string | undefined;
    }[];
    outputs: {
        type: string;
        name: string;
        description?: string | undefined;
    }[];
    sideEffects: string[];
    responsibilities: string[];
    attributes: {
        type: string;
        name: string;
        description?: string | undefined;
    }[];
    methods: {
        calls: {
            target: string;
        }[];
        name: string;
        summary: string;
        inputs: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        outputs: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        sideEffects: string[];
        signature?: string | undefined;
    }[];
    errors: string[];
    dependencies: string[];
    uiAccess: string[];
    backendAccess: string[];
    notes: string[];
}, {
    summary: string;
    responsibilities: string[];
    calls?: {
        target: string;
    }[] | undefined;
    inputs?: {
        type: string;
        name: string;
        description?: string | undefined;
    }[] | undefined;
    outputs?: {
        type: string;
        name: string;
        description?: string | undefined;
    }[] | undefined;
    sideEffects?: string[] | undefined;
    attributes?: {
        type: string;
        name: string;
        description?: string | undefined;
    }[] | undefined;
    methods?: {
        name: string;
        summary: string;
        calls?: {
            target: string;
        }[] | undefined;
        signature?: string | undefined;
        inputs?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        outputs?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        sideEffects?: string[] | undefined;
    }[] | undefined;
    errors?: string[] | undefined;
    dependencies?: string[] | undefined;
    uiAccess?: string[] | undefined;
    backendAccess?: string[] | undefined;
    notes?: string[] | undefined;
}>;
export type CodeContract = z.infer<typeof codeContractSchema>;
export declare const sourceRefSchema: z.ZodObject<{
    kind: z.ZodEnum<["prd", "repo", "generated", "trace"]>;
    path: z.ZodOptional<z.ZodString>;
    symbol: z.ZodOptional<z.ZodString>;
    section: z.ZodOptional<z.ZodString>;
    detail: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    kind: "prd" | "repo" | "generated" | "trace";
    symbol?: string | undefined;
    path?: string | undefined;
    section?: string | undefined;
    detail?: string | undefined;
}, {
    kind: "prd" | "repo" | "generated" | "trace";
    symbol?: string | undefined;
    path?: string | undefined;
    section?: string | undefined;
    detail?: string | undefined;
}>;
export type SourceRef = z.infer<typeof sourceRefSchema>;
export declare const blueprintNodeSchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<["module", "api", "class", "function", "ui-screen"]>;
    name: z.ZodString;
    summary: z.ZodString;
    path: z.ZodOptional<z.ZodString>;
    ownerId: z.ZodOptional<z.ZodString>;
    signature: z.ZodOptional<z.ZodString>;
    contract: z.ZodObject<{
        summary: z.ZodString;
        responsibilities: z.ZodArray<z.ZodString, "many">;
        inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type: string;
            name: string;
            description?: string | undefined;
        }, {
            type: string;
            name: string;
            description?: string | undefined;
        }>, "many">>;
        outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type: string;
            name: string;
            description?: string | undefined;
        }, {
            type: string;
            name: string;
            description?: string | undefined;
        }>, "many">>;
        attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodString;
            description: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type: string;
            name: string;
            description?: string | undefined;
        }, {
            type: string;
            name: string;
            description?: string | undefined;
        }>, "many">>;
        methods: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            signature: z.ZodOptional<z.ZodString>;
            summary: z.ZodString;
            inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                type: z.ZodString;
                description: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                type: string;
                name: string;
                description?: string | undefined;
            }, {
                type: string;
                name: string;
                description?: string | undefined;
            }>, "many">>;
            outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                type: z.ZodString;
                description: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                type: string;
                name: string;
                description?: string | undefined;
            }, {
                type: string;
                name: string;
                description?: string | undefined;
            }>, "many">>;
            sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
                target: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                target: string;
            }, {
                target: string;
            }>, "many">>;
        }, "strip", z.ZodTypeAny, {
            calls: {
                target: string;
            }[];
            name: string;
            summary: string;
            inputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            outputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            sideEffects: string[];
            signature?: string | undefined;
        }, {
            name: string;
            summary: string;
            calls?: {
                target: string;
            }[] | undefined;
            signature?: string | undefined;
            inputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            outputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            sideEffects?: string[] | undefined;
        }>, "many">>;
        sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        errors: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        dependencies: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
            target: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            target: string;
        }, {
            target: string;
        }>, "many">>;
        uiAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        backendAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        notes: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        calls: {
            target: string;
        }[];
        summary: string;
        inputs: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        outputs: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        sideEffects: string[];
        responsibilities: string[];
        attributes: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        methods: {
            calls: {
                target: string;
            }[];
            name: string;
            summary: string;
            inputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            outputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            sideEffects: string[];
            signature?: string | undefined;
        }[];
        errors: string[];
        dependencies: string[];
        uiAccess: string[];
        backendAccess: string[];
        notes: string[];
    }, {
        summary: string;
        responsibilities: string[];
        calls?: {
            target: string;
        }[] | undefined;
        inputs?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        outputs?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        sideEffects?: string[] | undefined;
        attributes?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        methods?: {
            name: string;
            summary: string;
            calls?: {
                target: string;
            }[] | undefined;
            signature?: string | undefined;
            inputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            outputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            sideEffects?: string[] | undefined;
        }[] | undefined;
        errors?: string[] | undefined;
        dependencies?: string[] | undefined;
        uiAccess?: string[] | undefined;
        backendAccess?: string[] | undefined;
        notes?: string[] | undefined;
    }>;
    sourceRefs: z.ZodDefault<z.ZodArray<z.ZodObject<{
        kind: z.ZodEnum<["prd", "repo", "generated", "trace"]>;
        path: z.ZodOptional<z.ZodString>;
        symbol: z.ZodOptional<z.ZodString>;
        section: z.ZodOptional<z.ZodString>;
        detail: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        kind: "prd" | "repo" | "generated" | "trace";
        symbol?: string | undefined;
        path?: string | undefined;
        section?: string | undefined;
        detail?: string | undefined;
    }, {
        kind: "prd" | "repo" | "generated" | "trace";
        symbol?: string | undefined;
        path?: string | undefined;
        section?: string | undefined;
        detail?: string | undefined;
    }>, "many">>;
    generatedRefs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    traceRefs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    status: z.ZodDefault<z.ZodEnum<["spec_only", "implemented", "verified", "connected"]>>;
    specDraft: z.ZodOptional<z.ZodString>;
    implementationDraft: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "spec_only" | "implemented" | "verified" | "connected";
    name: string;
    summary: string;
    kind: "function" | "module" | "api" | "class" | "ui-screen";
    id: string;
    contract: {
        calls: {
            target: string;
        }[];
        summary: string;
        inputs: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        outputs: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        sideEffects: string[];
        responsibilities: string[];
        attributes: {
            type: string;
            name: string;
            description?: string | undefined;
        }[];
        methods: {
            calls: {
                target: string;
            }[];
            name: string;
            summary: string;
            inputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            outputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            sideEffects: string[];
            signature?: string | undefined;
        }[];
        errors: string[];
        dependencies: string[];
        uiAccess: string[];
        backendAccess: string[];
        notes: string[];
    };
    sourceRefs: {
        kind: "prd" | "repo" | "generated" | "trace";
        symbol?: string | undefined;
        path?: string | undefined;
        section?: string | undefined;
        detail?: string | undefined;
    }[];
    generatedRefs: string[];
    traceRefs: string[];
    path?: string | undefined;
    signature?: string | undefined;
    ownerId?: string | undefined;
    specDraft?: string | undefined;
    implementationDraft?: string | undefined;
}, {
    name: string;
    summary: string;
    kind: "function" | "module" | "api" | "class" | "ui-screen";
    id: string;
    contract: {
        summary: string;
        responsibilities: string[];
        calls?: {
            target: string;
        }[] | undefined;
        inputs?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        outputs?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        sideEffects?: string[] | undefined;
        attributes?: {
            type: string;
            name: string;
            description?: string | undefined;
        }[] | undefined;
        methods?: {
            name: string;
            summary: string;
            calls?: {
                target: string;
            }[] | undefined;
            signature?: string | undefined;
            inputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            outputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            sideEffects?: string[] | undefined;
        }[] | undefined;
        errors?: string[] | undefined;
        dependencies?: string[] | undefined;
        uiAccess?: string[] | undefined;
        backendAccess?: string[] | undefined;
        notes?: string[] | undefined;
    };
    path?: string | undefined;
    status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
    signature?: string | undefined;
    ownerId?: string | undefined;
    sourceRefs?: {
        kind: "prd" | "repo" | "generated" | "trace";
        symbol?: string | undefined;
        path?: string | undefined;
        section?: string | undefined;
        detail?: string | undefined;
    }[] | undefined;
    generatedRefs?: string[] | undefined;
    traceRefs?: string[] | undefined;
    specDraft?: string | undefined;
    implementationDraft?: string | undefined;
}>;
export type BlueprintNode = z.input<typeof blueprintNodeSchema>;
export type MaterializedBlueprintNode = z.infer<typeof blueprintNodeSchema>;
export declare const blueprintEdgeSchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodString;
    kind: z.ZodEnum<["imports", "calls", "inherits", "renders", "emits", "consumes", "reads-state", "writes-state"]>;
    label: z.ZodOptional<z.ZodString>;
    required: z.ZodBoolean;
    confidence: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
    from: string;
    to: string;
    required: boolean;
    confidence: number;
    label?: string | undefined;
}, {
    kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
    from: string;
    to: string;
    required: boolean;
    confidence: number;
    label?: string | undefined;
}>;
export type BlueprintEdge = z.infer<typeof blueprintEdgeSchema>;
export declare const blueprintPhaseSchema: z.ZodEnum<["spec", "implementation", "integration"]>;
export type BlueprintPhase = z.infer<typeof blueprintPhaseSchema>;
export declare const blueprintGraphSchema: z.ZodObject<{
    projectName: z.ZodString;
    phase: z.ZodDefault<z.ZodEnum<["spec", "implementation", "integration"]>>;
    generatedAt: z.ZodOptional<z.ZodString>;
    nodes: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<["module", "api", "class", "function", "ui-screen"]>;
        name: z.ZodString;
        summary: z.ZodString;
        path: z.ZodOptional<z.ZodString>;
        ownerId: z.ZodOptional<z.ZodString>;
        signature: z.ZodOptional<z.ZodString>;
        contract: z.ZodObject<{
            summary: z.ZodString;
            responsibilities: z.ZodArray<z.ZodString, "many">;
            inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                type: z.ZodString;
                description: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                type: string;
                name: string;
                description?: string | undefined;
            }, {
                type: string;
                name: string;
                description?: string | undefined;
            }>, "many">>;
            outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                type: z.ZodString;
                description: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                type: string;
                name: string;
                description?: string | undefined;
            }, {
                type: string;
                name: string;
                description?: string | undefined;
            }>, "many">>;
            attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                type: z.ZodString;
                description: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                type: string;
                name: string;
                description?: string | undefined;
            }, {
                type: string;
                name: string;
                description?: string | undefined;
            }>, "many">>;
            methods: z.ZodDefault<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                signature: z.ZodOptional<z.ZodString>;
                summary: z.ZodString;
                inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    name: z.ZodString;
                    type: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }>, "many">>;
                outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    name: z.ZodString;
                    type: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }>, "many">>;
                sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    target: z.ZodString;
                }, "strip", z.ZodTypeAny, {
                    target: string;
                }, {
                    target: string;
                }>, "many">>;
            }, "strip", z.ZodTypeAny, {
                calls: {
                    target: string;
                }[];
                name: string;
                summary: string;
                inputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                outputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                sideEffects: string[];
                signature?: string | undefined;
            }, {
                name: string;
                summary: string;
                calls?: {
                    target: string;
                }[] | undefined;
                signature?: string | undefined;
                inputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                outputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                sideEffects?: string[] | undefined;
            }>, "many">>;
            sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            errors: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            dependencies: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
                target: z.ZodString;
            }, "strip", z.ZodTypeAny, {
                target: string;
            }, {
                target: string;
            }>, "many">>;
            uiAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            backendAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            notes: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            calls: {
                target: string;
            }[];
            summary: string;
            inputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            outputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            sideEffects: string[];
            responsibilities: string[];
            attributes: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            methods: {
                calls: {
                    target: string;
                }[];
                name: string;
                summary: string;
                inputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                outputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                sideEffects: string[];
                signature?: string | undefined;
            }[];
            errors: string[];
            dependencies: string[];
            uiAccess: string[];
            backendAccess: string[];
            notes: string[];
        }, {
            summary: string;
            responsibilities: string[];
            calls?: {
                target: string;
            }[] | undefined;
            inputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            outputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            sideEffects?: string[] | undefined;
            attributes?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            methods?: {
                name: string;
                summary: string;
                calls?: {
                    target: string;
                }[] | undefined;
                signature?: string | undefined;
                inputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                outputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                sideEffects?: string[] | undefined;
            }[] | undefined;
            errors?: string[] | undefined;
            dependencies?: string[] | undefined;
            uiAccess?: string[] | undefined;
            backendAccess?: string[] | undefined;
            notes?: string[] | undefined;
        }>;
        sourceRefs: z.ZodDefault<z.ZodArray<z.ZodObject<{
            kind: z.ZodEnum<["prd", "repo", "generated", "trace"]>;
            path: z.ZodOptional<z.ZodString>;
            symbol: z.ZodOptional<z.ZodString>;
            section: z.ZodOptional<z.ZodString>;
            detail: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            kind: "prd" | "repo" | "generated" | "trace";
            symbol?: string | undefined;
            path?: string | undefined;
            section?: string | undefined;
            detail?: string | undefined;
        }, {
            kind: "prd" | "repo" | "generated" | "trace";
            symbol?: string | undefined;
            path?: string | undefined;
            section?: string | undefined;
            detail?: string | undefined;
        }>, "many">>;
        generatedRefs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        traceRefs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        status: z.ZodDefault<z.ZodEnum<["spec_only", "implemented", "verified", "connected"]>>;
        specDraft: z.ZodOptional<z.ZodString>;
        implementationDraft: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "spec_only" | "implemented" | "verified" | "connected";
        name: string;
        summary: string;
        kind: "function" | "module" | "api" | "class" | "ui-screen";
        id: string;
        contract: {
            calls: {
                target: string;
            }[];
            summary: string;
            inputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            outputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            sideEffects: string[];
            responsibilities: string[];
            attributes: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            methods: {
                calls: {
                    target: string;
                }[];
                name: string;
                summary: string;
                inputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                outputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                sideEffects: string[];
                signature?: string | undefined;
            }[];
            errors: string[];
            dependencies: string[];
            uiAccess: string[];
            backendAccess: string[];
            notes: string[];
        };
        sourceRefs: {
            kind: "prd" | "repo" | "generated" | "trace";
            symbol?: string | undefined;
            path?: string | undefined;
            section?: string | undefined;
            detail?: string | undefined;
        }[];
        generatedRefs: string[];
        traceRefs: string[];
        path?: string | undefined;
        signature?: string | undefined;
        ownerId?: string | undefined;
        specDraft?: string | undefined;
        implementationDraft?: string | undefined;
    }, {
        name: string;
        summary: string;
        kind: "function" | "module" | "api" | "class" | "ui-screen";
        id: string;
        contract: {
            summary: string;
            responsibilities: string[];
            calls?: {
                target: string;
            }[] | undefined;
            inputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            outputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            sideEffects?: string[] | undefined;
            attributes?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            methods?: {
                name: string;
                summary: string;
                calls?: {
                    target: string;
                }[] | undefined;
                signature?: string | undefined;
                inputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                outputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                sideEffects?: string[] | undefined;
            }[] | undefined;
            errors?: string[] | undefined;
            dependencies?: string[] | undefined;
            uiAccess?: string[] | undefined;
            backendAccess?: string[] | undefined;
            notes?: string[] | undefined;
        };
        path?: string | undefined;
        status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
        signature?: string | undefined;
        ownerId?: string | undefined;
        sourceRefs?: {
            kind: "prd" | "repo" | "generated" | "trace";
            symbol?: string | undefined;
            path?: string | undefined;
            section?: string | undefined;
            detail?: string | undefined;
        }[] | undefined;
        generatedRefs?: string[] | undefined;
        traceRefs?: string[] | undefined;
        specDraft?: string | undefined;
        implementationDraft?: string | undefined;
    }>, "many">;
    edges: z.ZodArray<z.ZodObject<{
        from: z.ZodString;
        to: z.ZodString;
        kind: z.ZodEnum<["imports", "calls", "inherits", "renders", "emits", "consumes", "reads-state", "writes-state"]>;
        label: z.ZodOptional<z.ZodString>;
        required: z.ZodBoolean;
        confidence: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
        from: string;
        to: string;
        required: boolean;
        confidence: number;
        label?: string | undefined;
    }, {
        kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
        from: string;
        to: string;
        required: boolean;
        confidence: number;
        label?: string | undefined;
    }>, "many">;
    workflows: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        steps: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        name: string;
        steps: string[];
    }, {
        name: string;
        steps: string[];
    }>, "many">>;
    warnings: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    projectName: string;
    phase: "spec" | "implementation" | "integration";
    nodes: {
        status: "spec_only" | "implemented" | "verified" | "connected";
        name: string;
        summary: string;
        kind: "function" | "module" | "api" | "class" | "ui-screen";
        id: string;
        contract: {
            calls: {
                target: string;
            }[];
            summary: string;
            inputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            outputs: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            sideEffects: string[];
            responsibilities: string[];
            attributes: {
                type: string;
                name: string;
                description?: string | undefined;
            }[];
            methods: {
                calls: {
                    target: string;
                }[];
                name: string;
                summary: string;
                inputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                outputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                sideEffects: string[];
                signature?: string | undefined;
            }[];
            errors: string[];
            dependencies: string[];
            uiAccess: string[];
            backendAccess: string[];
            notes: string[];
        };
        sourceRefs: {
            kind: "prd" | "repo" | "generated" | "trace";
            symbol?: string | undefined;
            path?: string | undefined;
            section?: string | undefined;
            detail?: string | undefined;
        }[];
        generatedRefs: string[];
        traceRefs: string[];
        path?: string | undefined;
        signature?: string | undefined;
        ownerId?: string | undefined;
        specDraft?: string | undefined;
        implementationDraft?: string | undefined;
    }[];
    edges: {
        kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
        from: string;
        to: string;
        required: boolean;
        confidence: number;
        label?: string | undefined;
    }[];
    workflows: {
        name: string;
        steps: string[];
    }[];
    warnings: string[];
    generatedAt?: string | undefined;
}, {
    projectName: string;
    nodes: {
        name: string;
        summary: string;
        kind: "function" | "module" | "api" | "class" | "ui-screen";
        id: string;
        contract: {
            summary: string;
            responsibilities: string[];
            calls?: {
                target: string;
            }[] | undefined;
            inputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            outputs?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            sideEffects?: string[] | undefined;
            attributes?: {
                type: string;
                name: string;
                description?: string | undefined;
            }[] | undefined;
            methods?: {
                name: string;
                summary: string;
                calls?: {
                    target: string;
                }[] | undefined;
                signature?: string | undefined;
                inputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                outputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                sideEffects?: string[] | undefined;
            }[] | undefined;
            errors?: string[] | undefined;
            dependencies?: string[] | undefined;
            uiAccess?: string[] | undefined;
            backendAccess?: string[] | undefined;
            notes?: string[] | undefined;
        };
        path?: string | undefined;
        status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
        signature?: string | undefined;
        ownerId?: string | undefined;
        sourceRefs?: {
            kind: "prd" | "repo" | "generated" | "trace";
            symbol?: string | undefined;
            path?: string | undefined;
            section?: string | undefined;
            detail?: string | undefined;
        }[] | undefined;
        generatedRefs?: string[] | undefined;
        traceRefs?: string[] | undefined;
        specDraft?: string | undefined;
        implementationDraft?: string | undefined;
    }[];
    edges: {
        kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
        from: string;
        to: string;
        required: boolean;
        confidence: number;
        label?: string | undefined;
    }[];
    phase?: "spec" | "implementation" | "integration" | undefined;
    generatedAt?: string | undefined;
    workflows?: {
        name: string;
        steps: string[];
    }[] | undefined;
    warnings?: string[] | undefined;
}>;
export type BlueprintGraph = z.input<typeof blueprintGraphSchema>;
export type MaterializedBlueprintGraph = z.infer<typeof blueprintGraphSchema>;
export declare const variantBenchmarkSchema: z.ZodObject<{
    scalability: z.ZodNumber;
    estimatedCostScore: z.ZodNumber;
    performance: z.ZodNumber;
    maintainability: z.ZodNumber;
    fitness: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    scalability: number;
    estimatedCostScore: number;
    performance: number;
    maintainability: number;
    fitness: number;
}, {
    scalability: number;
    estimatedCostScore: number;
    performance: number;
    maintainability: number;
    fitness: number;
}>;
export type VariantBenchmark = z.infer<typeof variantBenchmarkSchema>;
export declare const architectureVariantSchema: z.ZodObject<{
    id: z.ZodString;
    style: z.ZodEnum<["monolith", "microservices", "serverless"]>;
    generation: z.ZodNumber;
    graph: z.ZodObject<{
        projectName: z.ZodString;
        phase: z.ZodDefault<z.ZodEnum<["spec", "implementation", "integration"]>>;
        generatedAt: z.ZodOptional<z.ZodString>;
        nodes: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            kind: z.ZodEnum<["module", "api", "class", "function", "ui-screen"]>;
            name: z.ZodString;
            summary: z.ZodString;
            path: z.ZodOptional<z.ZodString>;
            ownerId: z.ZodOptional<z.ZodString>;
            signature: z.ZodOptional<z.ZodString>;
            contract: z.ZodObject<{
                summary: z.ZodString;
                responsibilities: z.ZodArray<z.ZodString, "many">;
                inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    name: z.ZodString;
                    type: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }>, "many">>;
                outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    name: z.ZodString;
                    type: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }>, "many">>;
                attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    name: z.ZodString;
                    type: z.ZodString;
                    description: z.ZodOptional<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }, {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }>, "many">>;
                methods: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    name: z.ZodString;
                    signature: z.ZodOptional<z.ZodString>;
                    summary: z.ZodString;
                    inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        name: z.ZodString;
                        type: z.ZodString;
                        description: z.ZodOptional<z.ZodString>;
                    }, "strip", z.ZodTypeAny, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }>, "many">>;
                    outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        name: z.ZodString;
                        type: z.ZodString;
                        description: z.ZodOptional<z.ZodString>;
                    }, "strip", z.ZodTypeAny, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }>, "many">>;
                    sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                    calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        target: z.ZodString;
                    }, "strip", z.ZodTypeAny, {
                        target: string;
                    }, {
                        target: string;
                    }>, "many">>;
                }, "strip", z.ZodTypeAny, {
                    calls: {
                        target: string;
                    }[];
                    name: string;
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    signature?: string | undefined;
                }, {
                    name: string;
                    summary: string;
                    calls?: {
                        target: string;
                    }[] | undefined;
                    signature?: string | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                }>, "many">>;
                sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                errors: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                dependencies: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    target: z.ZodString;
                }, "strip", z.ZodTypeAny, {
                    target: string;
                }, {
                    target: string;
                }>, "many">>;
                uiAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                backendAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                notes: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            }, "strip", z.ZodTypeAny, {
                calls: {
                    target: string;
                }[];
                summary: string;
                inputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                outputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                sideEffects: string[];
                responsibilities: string[];
                attributes: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                methods: {
                    calls: {
                        target: string;
                    }[];
                    name: string;
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    signature?: string | undefined;
                }[];
                errors: string[];
                dependencies: string[];
                uiAccess: string[];
                backendAccess: string[];
                notes: string[];
            }, {
                summary: string;
                responsibilities: string[];
                calls?: {
                    target: string;
                }[] | undefined;
                inputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                outputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                sideEffects?: string[] | undefined;
                attributes?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                methods?: {
                    name: string;
                    summary: string;
                    calls?: {
                        target: string;
                    }[] | undefined;
                    signature?: string | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                }[] | undefined;
                errors?: string[] | undefined;
                dependencies?: string[] | undefined;
                uiAccess?: string[] | undefined;
                backendAccess?: string[] | undefined;
                notes?: string[] | undefined;
            }>;
            sourceRefs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                kind: z.ZodEnum<["prd", "repo", "generated", "trace"]>;
                path: z.ZodOptional<z.ZodString>;
                symbol: z.ZodOptional<z.ZodString>;
                section: z.ZodOptional<z.ZodString>;
                detail: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                kind: "prd" | "repo" | "generated" | "trace";
                symbol?: string | undefined;
                path?: string | undefined;
                section?: string | undefined;
                detail?: string | undefined;
            }, {
                kind: "prd" | "repo" | "generated" | "trace";
                symbol?: string | undefined;
                path?: string | undefined;
                section?: string | undefined;
                detail?: string | undefined;
            }>, "many">>;
            generatedRefs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            traceRefs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            status: z.ZodDefault<z.ZodEnum<["spec_only", "implemented", "verified", "connected"]>>;
            specDraft: z.ZodOptional<z.ZodString>;
            implementationDraft: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            status: "spec_only" | "implemented" | "verified" | "connected";
            name: string;
            summary: string;
            kind: "function" | "module" | "api" | "class" | "ui-screen";
            id: string;
            contract: {
                calls: {
                    target: string;
                }[];
                summary: string;
                inputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                outputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                sideEffects: string[];
                responsibilities: string[];
                attributes: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                methods: {
                    calls: {
                        target: string;
                    }[];
                    name: string;
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    signature?: string | undefined;
                }[];
                errors: string[];
                dependencies: string[];
                uiAccess: string[];
                backendAccess: string[];
                notes: string[];
            };
            sourceRefs: {
                kind: "prd" | "repo" | "generated" | "trace";
                symbol?: string | undefined;
                path?: string | undefined;
                section?: string | undefined;
                detail?: string | undefined;
            }[];
            generatedRefs: string[];
            traceRefs: string[];
            path?: string | undefined;
            signature?: string | undefined;
            ownerId?: string | undefined;
            specDraft?: string | undefined;
            implementationDraft?: string | undefined;
        }, {
            name: string;
            summary: string;
            kind: "function" | "module" | "api" | "class" | "ui-screen";
            id: string;
            contract: {
                summary: string;
                responsibilities: string[];
                calls?: {
                    target: string;
                }[] | undefined;
                inputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                outputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                sideEffects?: string[] | undefined;
                attributes?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                methods?: {
                    name: string;
                    summary: string;
                    calls?: {
                        target: string;
                    }[] | undefined;
                    signature?: string | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                }[] | undefined;
                errors?: string[] | undefined;
                dependencies?: string[] | undefined;
                uiAccess?: string[] | undefined;
                backendAccess?: string[] | undefined;
                notes?: string[] | undefined;
            };
            path?: string | undefined;
            status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
            signature?: string | undefined;
            ownerId?: string | undefined;
            sourceRefs?: {
                kind: "prd" | "repo" | "generated" | "trace";
                symbol?: string | undefined;
                path?: string | undefined;
                section?: string | undefined;
                detail?: string | undefined;
            }[] | undefined;
            generatedRefs?: string[] | undefined;
            traceRefs?: string[] | undefined;
            specDraft?: string | undefined;
            implementationDraft?: string | undefined;
        }>, "many">;
        edges: z.ZodArray<z.ZodObject<{
            from: z.ZodString;
            to: z.ZodString;
            kind: z.ZodEnum<["imports", "calls", "inherits", "renders", "emits", "consumes", "reads-state", "writes-state"]>;
            label: z.ZodOptional<z.ZodString>;
            required: z.ZodBoolean;
            confidence: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
            from: string;
            to: string;
            required: boolean;
            confidence: number;
            label?: string | undefined;
        }, {
            kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
            from: string;
            to: string;
            required: boolean;
            confidence: number;
            label?: string | undefined;
        }>, "many">;
        workflows: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            steps: z.ZodArray<z.ZodString, "many">;
        }, "strip", z.ZodTypeAny, {
            name: string;
            steps: string[];
        }, {
            name: string;
            steps: string[];
        }>, "many">>;
        warnings: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        projectName: string;
        phase: "spec" | "implementation" | "integration";
        nodes: {
            status: "spec_only" | "implemented" | "verified" | "connected";
            name: string;
            summary: string;
            kind: "function" | "module" | "api" | "class" | "ui-screen";
            id: string;
            contract: {
                calls: {
                    target: string;
                }[];
                summary: string;
                inputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                outputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                sideEffects: string[];
                responsibilities: string[];
                attributes: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                methods: {
                    calls: {
                        target: string;
                    }[];
                    name: string;
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    signature?: string | undefined;
                }[];
                errors: string[];
                dependencies: string[];
                uiAccess: string[];
                backendAccess: string[];
                notes: string[];
            };
            sourceRefs: {
                kind: "prd" | "repo" | "generated" | "trace";
                symbol?: string | undefined;
                path?: string | undefined;
                section?: string | undefined;
                detail?: string | undefined;
            }[];
            generatedRefs: string[];
            traceRefs: string[];
            path?: string | undefined;
            signature?: string | undefined;
            ownerId?: string | undefined;
            specDraft?: string | undefined;
            implementationDraft?: string | undefined;
        }[];
        edges: {
            kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
            from: string;
            to: string;
            required: boolean;
            confidence: number;
            label?: string | undefined;
        }[];
        workflows: {
            name: string;
            steps: string[];
        }[];
        warnings: string[];
        generatedAt?: string | undefined;
    }, {
        projectName: string;
        nodes: {
            name: string;
            summary: string;
            kind: "function" | "module" | "api" | "class" | "ui-screen";
            id: string;
            contract: {
                summary: string;
                responsibilities: string[];
                calls?: {
                    target: string;
                }[] | undefined;
                inputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                outputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                sideEffects?: string[] | undefined;
                attributes?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                methods?: {
                    name: string;
                    summary: string;
                    calls?: {
                        target: string;
                    }[] | undefined;
                    signature?: string | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                }[] | undefined;
                errors?: string[] | undefined;
                dependencies?: string[] | undefined;
                uiAccess?: string[] | undefined;
                backendAccess?: string[] | undefined;
                notes?: string[] | undefined;
            };
            path?: string | undefined;
            status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
            signature?: string | undefined;
            ownerId?: string | undefined;
            sourceRefs?: {
                kind: "prd" | "repo" | "generated" | "trace";
                symbol?: string | undefined;
                path?: string | undefined;
                section?: string | undefined;
                detail?: string | undefined;
            }[] | undefined;
            generatedRefs?: string[] | undefined;
            traceRefs?: string[] | undefined;
            specDraft?: string | undefined;
            implementationDraft?: string | undefined;
        }[];
        edges: {
            kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
            from: string;
            to: string;
            required: boolean;
            confidence: number;
            label?: string | undefined;
        }[];
        phase?: "spec" | "implementation" | "integration" | undefined;
        generatedAt?: string | undefined;
        workflows?: {
            name: string;
            steps: string[];
        }[] | undefined;
        warnings?: string[] | undefined;
    }>;
    benchmark: z.ZodObject<{
        scalability: z.ZodNumber;
        estimatedCostScore: z.ZodNumber;
        performance: z.ZodNumber;
        maintainability: z.ZodNumber;
        fitness: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        scalability: number;
        estimatedCostScore: number;
        performance: number;
        maintainability: number;
        fitness: number;
    }, {
        scalability: number;
        estimatedCostScore: number;
        performance: number;
        maintainability: number;
        fitness: number;
    }>;
    provenance: z.ZodEnum<["deterministic", "ai", "heuristic", "simulated", "observed"]>;
    maturity: z.ZodEnum<["production", "preview", "experimental", "scaffold"]>;
    rank: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: string;
    style: "monolith" | "microservices" | "serverless";
    generation: number;
    graph: {
        projectName: string;
        phase: "spec" | "implementation" | "integration";
        nodes: {
            status: "spec_only" | "implemented" | "verified" | "connected";
            name: string;
            summary: string;
            kind: "function" | "module" | "api" | "class" | "ui-screen";
            id: string;
            contract: {
                calls: {
                    target: string;
                }[];
                summary: string;
                inputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                outputs: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                sideEffects: string[];
                responsibilities: string[];
                attributes: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[];
                methods: {
                    calls: {
                        target: string;
                    }[];
                    name: string;
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    signature?: string | undefined;
                }[];
                errors: string[];
                dependencies: string[];
                uiAccess: string[];
                backendAccess: string[];
                notes: string[];
            };
            sourceRefs: {
                kind: "prd" | "repo" | "generated" | "trace";
                symbol?: string | undefined;
                path?: string | undefined;
                section?: string | undefined;
                detail?: string | undefined;
            }[];
            generatedRefs: string[];
            traceRefs: string[];
            path?: string | undefined;
            signature?: string | undefined;
            ownerId?: string | undefined;
            specDraft?: string | undefined;
            implementationDraft?: string | undefined;
        }[];
        edges: {
            kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
            from: string;
            to: string;
            required: boolean;
            confidence: number;
            label?: string | undefined;
        }[];
        workflows: {
            name: string;
            steps: string[];
        }[];
        warnings: string[];
        generatedAt?: string | undefined;
    };
    benchmark: {
        scalability: number;
        estimatedCostScore: number;
        performance: number;
        maintainability: number;
        fitness: number;
    };
    provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
    maturity: "production" | "preview" | "experimental" | "scaffold";
    rank: number;
}, {
    id: string;
    style: "monolith" | "microservices" | "serverless";
    generation: number;
    graph: {
        projectName: string;
        nodes: {
            name: string;
            summary: string;
            kind: "function" | "module" | "api" | "class" | "ui-screen";
            id: string;
            contract: {
                summary: string;
                responsibilities: string[];
                calls?: {
                    target: string;
                }[] | undefined;
                inputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                outputs?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                sideEffects?: string[] | undefined;
                attributes?: {
                    type: string;
                    name: string;
                    description?: string | undefined;
                }[] | undefined;
                methods?: {
                    name: string;
                    summary: string;
                    calls?: {
                        target: string;
                    }[] | undefined;
                    signature?: string | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                }[] | undefined;
                errors?: string[] | undefined;
                dependencies?: string[] | undefined;
                uiAccess?: string[] | undefined;
                backendAccess?: string[] | undefined;
                notes?: string[] | undefined;
            };
            path?: string | undefined;
            status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
            signature?: string | undefined;
            ownerId?: string | undefined;
            sourceRefs?: {
                kind: "prd" | "repo" | "generated" | "trace";
                symbol?: string | undefined;
                path?: string | undefined;
                section?: string | undefined;
                detail?: string | undefined;
            }[] | undefined;
            generatedRefs?: string[] | undefined;
            traceRefs?: string[] | undefined;
            specDraft?: string | undefined;
            implementationDraft?: string | undefined;
        }[];
        edges: {
            kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
            from: string;
            to: string;
            required: boolean;
            confidence: number;
            label?: string | undefined;
        }[];
        phase?: "spec" | "implementation" | "integration" | undefined;
        generatedAt?: string | undefined;
        workflows?: {
            name: string;
            steps: string[];
        }[] | undefined;
        warnings?: string[] | undefined;
    };
    benchmark: {
        scalability: number;
        estimatedCostScore: number;
        performance: number;
        maintainability: number;
        fitness: number;
    };
    provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
    maturity: "production" | "preview" | "experimental" | "scaffold";
    rank: number;
}>;
export type ArchitectureVariant = z.infer<typeof architectureVariantSchema>;
export declare const tournamentResultSchema: z.ZodObject<{
    projectName: z.ZodString;
    evolvedAt: z.ZodString;
    provenance: z.ZodEnum<["deterministic", "ai", "heuristic", "simulated", "observed"]>;
    maturity: z.ZodEnum<["production", "preview", "experimental", "scaffold"]>;
    generationCount: z.ZodNumber;
    populationSize: z.ZodNumber;
    variants: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        style: z.ZodEnum<["monolith", "microservices", "serverless"]>;
        generation: z.ZodNumber;
        graph: z.ZodObject<{
            projectName: z.ZodString;
            phase: z.ZodDefault<z.ZodEnum<["spec", "implementation", "integration"]>>;
            generatedAt: z.ZodOptional<z.ZodString>;
            nodes: z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                kind: z.ZodEnum<["module", "api", "class", "function", "ui-screen"]>;
                name: z.ZodString;
                summary: z.ZodString;
                path: z.ZodOptional<z.ZodString>;
                ownerId: z.ZodOptional<z.ZodString>;
                signature: z.ZodOptional<z.ZodString>;
                contract: z.ZodObject<{
                    summary: z.ZodString;
                    responsibilities: z.ZodArray<z.ZodString, "many">;
                    inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        name: z.ZodString;
                        type: z.ZodString;
                        description: z.ZodOptional<z.ZodString>;
                    }, "strip", z.ZodTypeAny, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }>, "many">>;
                    outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        name: z.ZodString;
                        type: z.ZodString;
                        description: z.ZodOptional<z.ZodString>;
                    }, "strip", z.ZodTypeAny, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }>, "many">>;
                    attributes: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        name: z.ZodString;
                        type: z.ZodString;
                        description: z.ZodOptional<z.ZodString>;
                    }, "strip", z.ZodTypeAny, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }, {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }>, "many">>;
                    methods: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        name: z.ZodString;
                        signature: z.ZodOptional<z.ZodString>;
                        summary: z.ZodString;
                        inputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                            name: z.ZodString;
                            type: z.ZodString;
                            description: z.ZodOptional<z.ZodString>;
                        }, "strip", z.ZodTypeAny, {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }, {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }>, "many">>;
                        outputs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                            name: z.ZodString;
                            type: z.ZodString;
                            description: z.ZodOptional<z.ZodString>;
                        }, "strip", z.ZodTypeAny, {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }, {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }>, "many">>;
                        sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                        calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
                            target: z.ZodString;
                        }, "strip", z.ZodTypeAny, {
                            target: string;
                        }, {
                            target: string;
                        }>, "many">>;
                    }, "strip", z.ZodTypeAny, {
                        calls: {
                            target: string;
                        }[];
                        name: string;
                        summary: string;
                        inputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        outputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        sideEffects: string[];
                        signature?: string | undefined;
                    }, {
                        name: string;
                        summary: string;
                        calls?: {
                            target: string;
                        }[] | undefined;
                        signature?: string | undefined;
                        inputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        outputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        sideEffects?: string[] | undefined;
                    }>, "many">>;
                    sideEffects: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                    errors: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                    dependencies: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                    calls: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        target: z.ZodString;
                    }, "strip", z.ZodTypeAny, {
                        target: string;
                    }, {
                        target: string;
                    }>, "many">>;
                    uiAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                    backendAccess: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                    notes: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                }, "strip", z.ZodTypeAny, {
                    calls: {
                        target: string;
                    }[];
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    responsibilities: string[];
                    attributes: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    methods: {
                        calls: {
                            target: string;
                        }[];
                        name: string;
                        summary: string;
                        inputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        outputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        sideEffects: string[];
                        signature?: string | undefined;
                    }[];
                    errors: string[];
                    dependencies: string[];
                    uiAccess: string[];
                    backendAccess: string[];
                    notes: string[];
                }, {
                    summary: string;
                    responsibilities: string[];
                    calls?: {
                        target: string;
                    }[] | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                    attributes?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    methods?: {
                        name: string;
                        summary: string;
                        calls?: {
                            target: string;
                        }[] | undefined;
                        signature?: string | undefined;
                        inputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        outputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        sideEffects?: string[] | undefined;
                    }[] | undefined;
                    errors?: string[] | undefined;
                    dependencies?: string[] | undefined;
                    uiAccess?: string[] | undefined;
                    backendAccess?: string[] | undefined;
                    notes?: string[] | undefined;
                }>;
                sourceRefs: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    kind: z.ZodEnum<["prd", "repo", "generated", "trace"]>;
                    path: z.ZodOptional<z.ZodString>;
                    symbol: z.ZodOptional<z.ZodString>;
                    section: z.ZodOptional<z.ZodString>;
                    detail: z.ZodOptional<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }, {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }>, "many">>;
                generatedRefs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                traceRefs: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
                status: z.ZodDefault<z.ZodEnum<["spec_only", "implemented", "verified", "connected"]>>;
                specDraft: z.ZodOptional<z.ZodString>;
                implementationDraft: z.ZodOptional<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                status: "spec_only" | "implemented" | "verified" | "connected";
                name: string;
                summary: string;
                kind: "function" | "module" | "api" | "class" | "ui-screen";
                id: string;
                contract: {
                    calls: {
                        target: string;
                    }[];
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    responsibilities: string[];
                    attributes: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    methods: {
                        calls: {
                            target: string;
                        }[];
                        name: string;
                        summary: string;
                        inputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        outputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        sideEffects: string[];
                        signature?: string | undefined;
                    }[];
                    errors: string[];
                    dependencies: string[];
                    uiAccess: string[];
                    backendAccess: string[];
                    notes: string[];
                };
                sourceRefs: {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }[];
                generatedRefs: string[];
                traceRefs: string[];
                path?: string | undefined;
                signature?: string | undefined;
                ownerId?: string | undefined;
                specDraft?: string | undefined;
                implementationDraft?: string | undefined;
            }, {
                name: string;
                summary: string;
                kind: "function" | "module" | "api" | "class" | "ui-screen";
                id: string;
                contract: {
                    summary: string;
                    responsibilities: string[];
                    calls?: {
                        target: string;
                    }[] | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                    attributes?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    methods?: {
                        name: string;
                        summary: string;
                        calls?: {
                            target: string;
                        }[] | undefined;
                        signature?: string | undefined;
                        inputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        outputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        sideEffects?: string[] | undefined;
                    }[] | undefined;
                    errors?: string[] | undefined;
                    dependencies?: string[] | undefined;
                    uiAccess?: string[] | undefined;
                    backendAccess?: string[] | undefined;
                    notes?: string[] | undefined;
                };
                path?: string | undefined;
                status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
                signature?: string | undefined;
                ownerId?: string | undefined;
                sourceRefs?: {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }[] | undefined;
                generatedRefs?: string[] | undefined;
                traceRefs?: string[] | undefined;
                specDraft?: string | undefined;
                implementationDraft?: string | undefined;
            }>, "many">;
            edges: z.ZodArray<z.ZodObject<{
                from: z.ZodString;
                to: z.ZodString;
                kind: z.ZodEnum<["imports", "calls", "inherits", "renders", "emits", "consumes", "reads-state", "writes-state"]>;
                label: z.ZodOptional<z.ZodString>;
                required: z.ZodBoolean;
                confidence: z.ZodNumber;
            }, "strip", z.ZodTypeAny, {
                kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
                from: string;
                to: string;
                required: boolean;
                confidence: number;
                label?: string | undefined;
            }, {
                kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
                from: string;
                to: string;
                required: boolean;
                confidence: number;
                label?: string | undefined;
            }>, "many">;
            workflows: z.ZodDefault<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                steps: z.ZodArray<z.ZodString, "many">;
            }, "strip", z.ZodTypeAny, {
                name: string;
                steps: string[];
            }, {
                name: string;
                steps: string[];
            }>, "many">>;
            warnings: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            projectName: string;
            phase: "spec" | "implementation" | "integration";
            nodes: {
                status: "spec_only" | "implemented" | "verified" | "connected";
                name: string;
                summary: string;
                kind: "function" | "module" | "api" | "class" | "ui-screen";
                id: string;
                contract: {
                    calls: {
                        target: string;
                    }[];
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    responsibilities: string[];
                    attributes: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    methods: {
                        calls: {
                            target: string;
                        }[];
                        name: string;
                        summary: string;
                        inputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        outputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        sideEffects: string[];
                        signature?: string | undefined;
                    }[];
                    errors: string[];
                    dependencies: string[];
                    uiAccess: string[];
                    backendAccess: string[];
                    notes: string[];
                };
                sourceRefs: {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }[];
                generatedRefs: string[];
                traceRefs: string[];
                path?: string | undefined;
                signature?: string | undefined;
                ownerId?: string | undefined;
                specDraft?: string | undefined;
                implementationDraft?: string | undefined;
            }[];
            edges: {
                kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
                from: string;
                to: string;
                required: boolean;
                confidence: number;
                label?: string | undefined;
            }[];
            workflows: {
                name: string;
                steps: string[];
            }[];
            warnings: string[];
            generatedAt?: string | undefined;
        }, {
            projectName: string;
            nodes: {
                name: string;
                summary: string;
                kind: "function" | "module" | "api" | "class" | "ui-screen";
                id: string;
                contract: {
                    summary: string;
                    responsibilities: string[];
                    calls?: {
                        target: string;
                    }[] | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                    attributes?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    methods?: {
                        name: string;
                        summary: string;
                        calls?: {
                            target: string;
                        }[] | undefined;
                        signature?: string | undefined;
                        inputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        outputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        sideEffects?: string[] | undefined;
                    }[] | undefined;
                    errors?: string[] | undefined;
                    dependencies?: string[] | undefined;
                    uiAccess?: string[] | undefined;
                    backendAccess?: string[] | undefined;
                    notes?: string[] | undefined;
                };
                path?: string | undefined;
                status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
                signature?: string | undefined;
                ownerId?: string | undefined;
                sourceRefs?: {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }[] | undefined;
                generatedRefs?: string[] | undefined;
                traceRefs?: string[] | undefined;
                specDraft?: string | undefined;
                implementationDraft?: string | undefined;
            }[];
            edges: {
                kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
                from: string;
                to: string;
                required: boolean;
                confidence: number;
                label?: string | undefined;
            }[];
            phase?: "spec" | "implementation" | "integration" | undefined;
            generatedAt?: string | undefined;
            workflows?: {
                name: string;
                steps: string[];
            }[] | undefined;
            warnings?: string[] | undefined;
        }>;
        benchmark: z.ZodObject<{
            scalability: z.ZodNumber;
            estimatedCostScore: z.ZodNumber;
            performance: z.ZodNumber;
            maintainability: z.ZodNumber;
            fitness: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            scalability: number;
            estimatedCostScore: number;
            performance: number;
            maintainability: number;
            fitness: number;
        }, {
            scalability: number;
            estimatedCostScore: number;
            performance: number;
            maintainability: number;
            fitness: number;
        }>;
        provenance: z.ZodEnum<["deterministic", "ai", "heuristic", "simulated", "observed"]>;
        maturity: z.ZodEnum<["production", "preview", "experimental", "scaffold"]>;
        rank: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        id: string;
        style: "monolith" | "microservices" | "serverless";
        generation: number;
        graph: {
            projectName: string;
            phase: "spec" | "implementation" | "integration";
            nodes: {
                status: "spec_only" | "implemented" | "verified" | "connected";
                name: string;
                summary: string;
                kind: "function" | "module" | "api" | "class" | "ui-screen";
                id: string;
                contract: {
                    calls: {
                        target: string;
                    }[];
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    responsibilities: string[];
                    attributes: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    methods: {
                        calls: {
                            target: string;
                        }[];
                        name: string;
                        summary: string;
                        inputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        outputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        sideEffects: string[];
                        signature?: string | undefined;
                    }[];
                    errors: string[];
                    dependencies: string[];
                    uiAccess: string[];
                    backendAccess: string[];
                    notes: string[];
                };
                sourceRefs: {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }[];
                generatedRefs: string[];
                traceRefs: string[];
                path?: string | undefined;
                signature?: string | undefined;
                ownerId?: string | undefined;
                specDraft?: string | undefined;
                implementationDraft?: string | undefined;
            }[];
            edges: {
                kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
                from: string;
                to: string;
                required: boolean;
                confidence: number;
                label?: string | undefined;
            }[];
            workflows: {
                name: string;
                steps: string[];
            }[];
            warnings: string[];
            generatedAt?: string | undefined;
        };
        benchmark: {
            scalability: number;
            estimatedCostScore: number;
            performance: number;
            maintainability: number;
            fitness: number;
        };
        provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
        maturity: "production" | "preview" | "experimental" | "scaffold";
        rank: number;
    }, {
        id: string;
        style: "monolith" | "microservices" | "serverless";
        generation: number;
        graph: {
            projectName: string;
            nodes: {
                name: string;
                summary: string;
                kind: "function" | "module" | "api" | "class" | "ui-screen";
                id: string;
                contract: {
                    summary: string;
                    responsibilities: string[];
                    calls?: {
                        target: string;
                    }[] | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                    attributes?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    methods?: {
                        name: string;
                        summary: string;
                        calls?: {
                            target: string;
                        }[] | undefined;
                        signature?: string | undefined;
                        inputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        outputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        sideEffects?: string[] | undefined;
                    }[] | undefined;
                    errors?: string[] | undefined;
                    dependencies?: string[] | undefined;
                    uiAccess?: string[] | undefined;
                    backendAccess?: string[] | undefined;
                    notes?: string[] | undefined;
                };
                path?: string | undefined;
                status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
                signature?: string | undefined;
                ownerId?: string | undefined;
                sourceRefs?: {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }[] | undefined;
                generatedRefs?: string[] | undefined;
                traceRefs?: string[] | undefined;
                specDraft?: string | undefined;
                implementationDraft?: string | undefined;
            }[];
            edges: {
                kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
                from: string;
                to: string;
                required: boolean;
                confidence: number;
                label?: string | undefined;
            }[];
            phase?: "spec" | "implementation" | "integration" | undefined;
            generatedAt?: string | undefined;
            workflows?: {
                name: string;
                steps: string[];
            }[] | undefined;
            warnings?: string[] | undefined;
        };
        benchmark: {
            scalability: number;
            estimatedCostScore: number;
            performance: number;
            maintainability: number;
            fitness: number;
        };
        provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
        maturity: "production" | "preview" | "experimental" | "scaffold";
        rank: number;
    }>, "many">;
    winnerId: z.ZodString;
    summary: z.ZodString;
}, "strip", z.ZodTypeAny, {
    summary: string;
    projectName: string;
    provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
    maturity: "production" | "preview" | "experimental" | "scaffold";
    evolvedAt: string;
    generationCount: number;
    populationSize: number;
    variants: {
        id: string;
        style: "monolith" | "microservices" | "serverless";
        generation: number;
        graph: {
            projectName: string;
            phase: "spec" | "implementation" | "integration";
            nodes: {
                status: "spec_only" | "implemented" | "verified" | "connected";
                name: string;
                summary: string;
                kind: "function" | "module" | "api" | "class" | "ui-screen";
                id: string;
                contract: {
                    calls: {
                        target: string;
                    }[];
                    summary: string;
                    inputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    outputs: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    sideEffects: string[];
                    responsibilities: string[];
                    attributes: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[];
                    methods: {
                        calls: {
                            target: string;
                        }[];
                        name: string;
                        summary: string;
                        inputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        outputs: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[];
                        sideEffects: string[];
                        signature?: string | undefined;
                    }[];
                    errors: string[];
                    dependencies: string[];
                    uiAccess: string[];
                    backendAccess: string[];
                    notes: string[];
                };
                sourceRefs: {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }[];
                generatedRefs: string[];
                traceRefs: string[];
                path?: string | undefined;
                signature?: string | undefined;
                ownerId?: string | undefined;
                specDraft?: string | undefined;
                implementationDraft?: string | undefined;
            }[];
            edges: {
                kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
                from: string;
                to: string;
                required: boolean;
                confidence: number;
                label?: string | undefined;
            }[];
            workflows: {
                name: string;
                steps: string[];
            }[];
            warnings: string[];
            generatedAt?: string | undefined;
        };
        benchmark: {
            scalability: number;
            estimatedCostScore: number;
            performance: number;
            maintainability: number;
            fitness: number;
        };
        provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
        maturity: "production" | "preview" | "experimental" | "scaffold";
        rank: number;
    }[];
    winnerId: string;
}, {
    summary: string;
    projectName: string;
    provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
    maturity: "production" | "preview" | "experimental" | "scaffold";
    evolvedAt: string;
    generationCount: number;
    populationSize: number;
    variants: {
        id: string;
        style: "monolith" | "microservices" | "serverless";
        generation: number;
        graph: {
            projectName: string;
            nodes: {
                name: string;
                summary: string;
                kind: "function" | "module" | "api" | "class" | "ui-screen";
                id: string;
                contract: {
                    summary: string;
                    responsibilities: string[];
                    calls?: {
                        target: string;
                    }[] | undefined;
                    inputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    outputs?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    sideEffects?: string[] | undefined;
                    attributes?: {
                        type: string;
                        name: string;
                        description?: string | undefined;
                    }[] | undefined;
                    methods?: {
                        name: string;
                        summary: string;
                        calls?: {
                            target: string;
                        }[] | undefined;
                        signature?: string | undefined;
                        inputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        outputs?: {
                            type: string;
                            name: string;
                            description?: string | undefined;
                        }[] | undefined;
                        sideEffects?: string[] | undefined;
                    }[] | undefined;
                    errors?: string[] | undefined;
                    dependencies?: string[] | undefined;
                    uiAccess?: string[] | undefined;
                    backendAccess?: string[] | undefined;
                    notes?: string[] | undefined;
                };
                path?: string | undefined;
                status?: "spec_only" | "implemented" | "verified" | "connected" | undefined;
                signature?: string | undefined;
                ownerId?: string | undefined;
                sourceRefs?: {
                    kind: "prd" | "repo" | "generated" | "trace";
                    symbol?: string | undefined;
                    path?: string | undefined;
                    section?: string | undefined;
                    detail?: string | undefined;
                }[] | undefined;
                generatedRefs?: string[] | undefined;
                traceRefs?: string[] | undefined;
                specDraft?: string | undefined;
                implementationDraft?: string | undefined;
            }[];
            edges: {
                kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
                from: string;
                to: string;
                required: boolean;
                confidence: number;
                label?: string | undefined;
            }[];
            phase?: "spec" | "implementation" | "integration" | undefined;
            generatedAt?: string | undefined;
            workflows?: {
                name: string;
                steps: string[];
            }[] | undefined;
            warnings?: string[] | undefined;
        };
        benchmark: {
            scalability: number;
            estimatedCostScore: number;
            performance: number;
            maintainability: number;
            fitness: number;
        };
        provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
        maturity: "production" | "preview" | "experimental" | "scaffold";
        rank: number;
    }[];
    winnerId: string;
}>;
export type TournamentResult = z.infer<typeof tournamentResultSchema>;
export declare const ghostNodeSchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<["module", "api", "class", "function", "ui-screen"]>;
    name: z.ZodString;
    summary: z.ZodString;
    reason: z.ZodString;
    provenance: z.ZodDefault<z.ZodEnum<["deterministic", "ai", "heuristic", "simulated", "observed"]>>;
    maturity: z.ZodDefault<z.ZodEnum<["production", "preview", "experimental", "scaffold"]>>;
    suggestedEdge: z.ZodOptional<z.ZodObject<{
        from: z.ZodString;
        to: z.ZodString;
        kind: z.ZodEnum<["imports", "calls", "inherits", "renders", "emits", "consumes", "reads-state", "writes-state"]>;
    }, "strip", z.ZodTypeAny, {
        kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
        from: string;
        to: string;
    }, {
        kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
        from: string;
        to: string;
    }>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    summary: string;
    kind: "function" | "module" | "api" | "class" | "ui-screen";
    id: string;
    provenance: "deterministic" | "ai" | "heuristic" | "simulated" | "observed";
    maturity: "production" | "preview" | "experimental" | "scaffold";
    reason: string;
    suggestedEdge?: {
        kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
        from: string;
        to: string;
    } | undefined;
}, {
    name: string;
    summary: string;
    kind: "function" | "module" | "api" | "class" | "ui-screen";
    id: string;
    reason: string;
    provenance?: "deterministic" | "ai" | "heuristic" | "simulated" | "observed" | undefined;
    maturity?: "production" | "preview" | "experimental" | "scaffold" | undefined;
    suggestedEdge?: {
        kind: "imports" | "calls" | "inherits" | "renders" | "emits" | "consumes" | "reads-state" | "writes-state";
        from: string;
        to: string;
    } | undefined;
}>;
export type GhostNode = z.input<typeof ghostNodeSchema>;
export type MaterializedGhostNode = z.infer<typeof ghostNodeSchema>;
export declare const graphMetricsSchema: z.ZodObject<{
    analyzedAt: z.ZodString;
    nodeCount: z.ZodNumber;
    edgeCount: z.ZodNumber;
    nodesByKind: z.ZodRecord<z.ZodString, z.ZodNumber>;
    edgesByKind: z.ZodRecord<z.ZodString, z.ZodNumber>;
    nodesByStatus: z.ZodRecord<z.ZodString, z.ZodNumber>;
    density: z.ZodNumber;
    avgDegree: z.ZodNumber;
    maxInDegree: z.ZodNumber;
    maxOutDegree: z.ZodNumber;
    maxInDegreeNodeId: z.ZodOptional<z.ZodString>;
    maxOutDegreeNodeId: z.ZodOptional<z.ZodString>;
    avgMethodsPerNode: z.ZodNumber;
    avgResponsibilitiesPerNode: z.ZodNumber;
    totalMethods: z.ZodNumber;
    totalResponsibilities: z.ZodNumber;
    connectedComponents: z.ZodNumber;
    isolatedNodes: z.ZodNumber;
    leafNodes: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    analyzedAt: string;
    nodeCount: number;
    edgeCount: number;
    nodesByKind: Record<string, number>;
    edgesByKind: Record<string, number>;
    nodesByStatus: Record<string, number>;
    density: number;
    avgDegree: number;
    maxInDegree: number;
    maxOutDegree: number;
    avgMethodsPerNode: number;
    avgResponsibilitiesPerNode: number;
    totalMethods: number;
    totalResponsibilities: number;
    connectedComponents: number;
    isolatedNodes: number;
    leafNodes: number;
    maxInDegreeNodeId?: string | undefined;
    maxOutDegreeNodeId?: string | undefined;
}, {
    analyzedAt: string;
    nodeCount: number;
    edgeCount: number;
    nodesByKind: Record<string, number>;
    edgesByKind: Record<string, number>;
    nodesByStatus: Record<string, number>;
    density: number;
    avgDegree: number;
    maxInDegree: number;
    maxOutDegree: number;
    avgMethodsPerNode: number;
    avgResponsibilitiesPerNode: number;
    totalMethods: number;
    totalResponsibilities: number;
    connectedComponents: number;
    isolatedNodes: number;
    leafNodes: number;
    maxInDegreeNodeId?: string | undefined;
    maxOutDegreeNodeId?: string | undefined;
}>;
export type GraphMetrics = z.infer<typeof graphMetricsSchema>;
export declare const emptyContract: () => CodeContract;
//# sourceMappingURL=schema.d.ts.map