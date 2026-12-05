import { emptyContract } from "@abhinav2203/codeflow-core/schema";
import { matchBulletBody, matchHeadingBody } from "./line-patterns.js";
import { createNode, createNodeId, dedupeEdges, mergeContracts, mergeSourceRefs } from "./utils.js";
const WORKFLOW_PATTERN = /(.+?)\s*->\s*(.+)/;
const API_PATTERN = /^(GET|POST|PUT|PATCH|DELETE)\s+([^\s]+)/i;
const SIGNATURE_PATTERN = /^(?<name>[A-Za-z_$][\w$]*)\s*\((?<params>[^)]*)\)\s*(?::\s*(?<returnType>.+))?$/;
const TAGGED_ITEM_PATTERN = /^(screen|page|ui|api|endpoint|module|service|class|function|method)\s*:\s*(.+)$/i;
// Fenced code blocks: three or more backticks/tildes, optionally indented and
// followed by an info string (the language tag).
const FENCE_OPEN_PATTERN = /^[ \t]*(`{3,}|~{3,})(.*)$/;
// A closing fence carries no info string - only fence characters and whitespace.
const FENCE_CLOSE_PATTERN = /^[ \t]*(`{3,}|~{3,})[ \t]*$/;
// Leading kind word that may prefix a node name, e.g. "function validateToken(...)".
const KIND_PREFIX_PATTERN = /^(?:screen|page|ui|api|endpoint|module|service|class|function|method)\s*:?\s+(?=[A-Za-z_$])/i;
// Signature suffix, e.g. "validateToken(token: string): boolean".
const SIGNATURE_SUFFIX_PATTERN = /\(.*$/;
const titleToKind = (title) => {
    const lower = title.toLowerCase();
    if (/(screen|page|ui|frontend)/.test(lower)) {
        return "ui-screen";
    }
    if (/(api|endpoint|route|backend)/.test(lower)) {
        return "api";
    }
    if (/(class|service|controller|manager)/.test(lower)) {
        return "class";
    }
    if (/(function|method)/.test(lower)) {
        return "function";
    }
    if (/(module|component|domain)/.test(lower)) {
        return "module";
    }
    return null;
};
const normalizeLine = (line) => {
    const withoutNumbering = line.trim().replace(/^\d+\.\s+/, "");
    const bulletBody = matchBulletBody(withoutNumbering);
    return (bulletBody === null ? withoutNumbering : bulletBody).trim();
};
/**
 * Detect the fence that a line opens, if any.
 * Returns the fence character and its length so a matching close can be matched later.
 */
const detectFenceOpen = (line) => {
    const match = line.match(FENCE_OPEN_PATTERN);
    if (!match) {
        return null;
    }
    const marker = match[1];
    // A backtick fence's info string may not contain backticks.
    if (marker.startsWith("`") && match[2].includes("`")) {
        return null;
    }
    return { char: marker[0], length: marker.length };
};
/**
 * A fence is closed by a line holding the same character, at least as long as the
 * opening marker, with nothing but whitespace after it.
 */
const isFenceClose = (line, fence) => {
    const match = line.match(FENCE_CLOSE_PATTERN);
    if (!match) {
        return false;
    }
    const marker = match[1];
    return marker[0] === fence.char && marker.length >= fence.length;
};
const parseSections = (prdText) => {
    const lines = prdText.split(/\r?\n/);
    const sections = [];
    let current = { title: "Overview", lines: [] };
    let openFence = null;
    for (const rawLine of lines) {
        // Fenced code blocks (mermaid diagrams, snippets, ...) are not PRD content.
        // Everything between the fences is skipped, and an unclosed fence swallows
        // the remainder of the document.
        const normalized = normalizeLine(rawLine);
        if (openFence) {
            if (isFenceClose(normalized, openFence)) {
                openFence = null;
            }
            continue;
        }
        const fence = detectFenceOpen(normalized);
        if (fence) {
            openFence = fence;
            continue;
        }
        const headingBody = matchHeadingBody(rawLine);
        if (headingBody !== null) {
            if (current.lines.length > 0 || sections.length === 0) {
                sections.push(current);
            }
            current = { title: headingBody.trim(), lines: [] };
            continue;
        }
        if (normalized) {
            current.lines.push(normalized);
        }
    }
    if (current.lines.length > 0 || sections.length === 0) {
        sections.push(current);
    }
    return sections;
};
/**
 * Normalise a node or workflow-step name so that references can be matched
 * across formatting differences: case, a leading kind word ("function ",
 * "class: ", ...) and a trailing signature ("(token: string): boolean").
 */
const nodeLookupKey = (value) => value
    .replace(SIGNATURE_SUFFIX_PATTERN, "")
    .replace(KIND_PREFIX_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
const inferKindFromTaggedItem = (item) => {
    const match = item.match(TAGGED_ITEM_PATTERN);
    if (!match) {
        return null;
    }
    return titleToKind(match[1]);
};
const extractName = (item, fallbackKind) => {
    const tagMatch = item.match(TAGGED_ITEM_PATTERN);
    if (tagMatch) {
        return tagMatch[2].trim();
    }
    const apiMatch = item.match(API_PATTERN);
    if (apiMatch) {
        const path = apiMatch[2];
        // Handle API paths with function signatures like "POST /api/users/create(name: string, email: string)"
        // Truncate at first '(' if present (function signature in the path)
        const cleanPath = path.includes("(") ? path.split("(")[0] : path;
        return `${apiMatch[1].toUpperCase()} ${cleanPath}`;
    }
    if (fallbackKind === "ui-screen" && !/screen$/i.test(item)) {
        return item.endsWith("Screen") ? item : `${item} Screen`;
    }
    return item;
};
const parseContractFromItem = (item) => {
    const contract = emptyContract();
    const signatureMatch = item.match(SIGNATURE_PATTERN);
    contract.summary = item;
    contract.responsibilities = [item];
    if (signatureMatch?.groups) {
        const params = signatureMatch.groups.params
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean);
        contract.inputs = params.map((param) => {
            const [name, type] = param.split(":").map((value) => value.trim());
            return {
                name,
                type: type || "unknown"
            };
        });
        contract.outputs = [
            {
                name: "result",
                type: signatureMatch.groups.returnType?.trim() || "unknown"
            }
        ];
        contract.methods = [
            {
                name: signatureMatch.groups.name.trim(),
                signature: item,
                summary: item,
                inputs: contract.inputs,
                outputs: contract.outputs,
                sideEffects: [],
                calls: []
            }
        ];
    }
    else {
        const apiMatch = item.match(API_PATTERN);
        if (apiMatch) {
            contract.inputs = [
                {
                    name: "request",
                    type: "Request"
                }
            ];
            contract.outputs = [
                {
                    name: "response",
                    type: "Response"
                }
            ];
            contract.summary = `Handle ${apiMatch[1].toUpperCase()} ${apiMatch[2]}`;
            contract.responsibilities = [contract.summary];
        }
        // Ensure other array fields are explicitly set even when no signature/API match
        contract.attributes = contract.attributes ?? [];
        contract.sideEffects = contract.sideEffects ?? [];
        contract.errors = contract.errors ?? [];
        contract.dependencies = contract.dependencies ?? [];
        contract.calls = contract.calls ?? [];
        contract.uiAccess = contract.uiAccess ?? [];
        contract.backendAccess = contract.backendAccess ?? [];
        contract.notes = contract.notes ?? [];
    }
    return contract;
};
export const parsePrd = (prdText) => {
    const sections = parseSections(prdText);
    const warnings = [];
    const nodesById = new Map();
    const edges = [];
    const workflows = [];
    const pendingEdges = [];
    // Lookup tables so workflow steps can be matched against the nodes that were
    // actually declared in the document.
    const nodeByName = new Map();
    const nodeByKey = new Map();
    const indexNode = (id) => {
        const node = nodesById.get(id);
        if (!node) {
            return;
        }
        if (!nodeByName.has(node.name)) {
            nodeByName.set(node.name, node);
        }
        const key = nodeLookupKey(node.name);
        if (key && !nodeByKey.has(key)) {
            nodeByKey.set(key, node);
        }
    };
    const upsertNode = (kind, name, section, summary) => {
        const id = createNodeId(kind, name);
        const existing = nodesById.get(id);
        const node = createNode({
            id,
            kind,
            name,
            summary,
            contract: mergeContracts(parseContractFromItem(name), {
                ...emptyContract(),
                summary,
                responsibilities: [summary]
            }),
            sourceRefs: [
                {
                    kind: "prd",
                    section,
                    detail: summary
                }
            ]
        });
        if (existing) {
            nodesById.set(id, {
                ...existing,
                summary: existing.summary || summary,
                contract: mergeContracts(existing.contract, node.contract),
                sourceRefs: mergeSourceRefs(existing.sourceRefs ?? [], node.sourceRefs ?? [])
            });
            indexNode(id);
            return id;
        }
        nodesById.set(id, node);
        indexNode(id);
        return id;
    };
    for (const section of sections) {
        const sectionKind = titleToKind(section.title);
        for (const item of section.lines) {
            const workflowMatch = item.match(WORKFLOW_PATTERN);
            if (workflowMatch && item.includes("->")) {
                const steps = item
                    .split("->")
                    .map((value) => value.trim())
                    .filter(Boolean);
                if (steps.length >= 2) {
                    workflows.push({
                        name: `${section.title}: ${steps.join(" -> ")}`,
                        steps
                    });
                    for (let index = 0; index < steps.length - 1; index += 1) {
                        pendingEdges.push({
                            fromName: steps[index],
                            toName: steps[index + 1],
                            section: section.title
                        });
                    }
                }
                continue;
            }
            const inferredKind = inferKindFromTaggedItem(item) ?? sectionKind;
            if (!inferredKind) {
                warnings.push(`Skipped ambiguous PRD item "${item}" in section "${section.title}".`);
                continue;
            }
            const name = extractName(item, inferredKind);
            upsertNode(inferredKind, name, section.title, item);
        }
    }
    // Workflow endpoints are resolved after the whole document has been read, so a
    // step reuses the node it refers to (matched by name, case-insensitively and
    // ignoring any signature) instead of spawning a duplicate `module:` node.
    const resolveEndpoint = (name, section) => {
        const existing = nodeByName.get(name) ?? nodeByKey.get(nodeLookupKey(name));
        if (existing) {
            return existing.id;
        }
        return upsertNode("module", name, section, name);
    };
    for (const pending of pendingEdges) {
        edges.push({
            from: resolveEndpoint(pending.fromName, pending.section),
            to: resolveEndpoint(pending.toName, pending.section),
            kind: "calls",
            label: pending.section,
            required: true,
            confidence: 0.7
        });
    }
    return {
        nodes: [...nodesById.values()],
        edges: dedupeEdges(edges),
        workflows,
        warnings
    };
};
//# sourceMappingURL=prd.js.map