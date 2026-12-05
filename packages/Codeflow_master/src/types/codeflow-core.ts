/**
 * Type definitions for @abhinav2203/codeflow-core
 * Analysis core for blueprint generation, repository analysis, exports, and conflict detection
 */

export interface BlueprintNode {
  id: string;
  type: string;
  label: string;
  description?: string;
  position?: { x: number; y: number };
  data?: Record<string, any>;
}

export interface AnalysisResult {
  file: string;
  metrics: {
    lines: number;
    complexity: number;
    maintainability: number;
  };
  issues: Issue[];
}

export interface Issue {
  severity: 'error' | 'warning' | 'info';
  message: string;
  line?: number;
  rule?: string;
}

export interface RepositoryAnalysis {
  path: string;
  files: number;
  totalLines: number;
  languageBreakdown: Record<string, number>;
  issues: Issue[];
  timestamp: number;
}

export interface CodeflowCore {
  analyze(path: string): Promise<RepositoryAnalysis>;
  generateBlueprint(spec: BlueprintSpec): Promise<BlueprintNode[]>;
  detectConflicts(projectPath: string): Promise<Conflict[]>;
  exportBlueprint(nodes: BlueprintNode[], format: 'json' | 'yaml' | 'markdown'): string;
}

export interface BlueprintSpec {
  name: string;
  description?: string;
  nodes?: BlueprintNode[];
  options?: {
    includeTests?: boolean;
    includeDocumentation?: boolean;
    targetLanguage?: string;
  };
}

export interface Conflict {
  type: 'naming' | 'import' | 'dependency';
  files: string[];
  message: string;
  severity: 'error' | 'warning';
}

/**
 * The IDE-local BlueprintNode above is NOT the node shape the real
 * @abhinav2203/codeflow-core package produces. Real nodes carry
 * kind/name/summary (plus contract, sourceRefs, ...) instead of
 * type/label/description:
 *
 *   { id, kind, name, summary, path?, ownerId?, signature?, contract,
 *     sourceRefs[], generatedRefs[], traceRefs[], traceState?, status?,
 *     specDraft?, implementationDraft?, lastVerification?, mcpServers? }
 *
 * Both shapes reach the export paths (analyzeRepository and
 * generateBlueprint cast the real nodes straight into the local type), so the
 * emitters below resolve fields tolerantly and never print "undefined".
 */
export type BlueprintNodeLike = BlueprintNode & {
  kind?: string;
  name?: string;
  summary?: string;
  path?: string;
  ownerId?: string;
  signature?: string;
  contract?: unknown;
  sourceRefs?: unknown[];
  generatedRefs?: unknown[];
  traceRefs?: unknown[];
  traceState?: unknown;
  status?: string;
  specDraft?: string;
  implementationDraft?: string;
  lastVerification?: unknown;
  mcpServers?: unknown[];
};

/** First value that is a non-empty string, or undefined. */
const firstNonEmpty = (...values: unknown[]): string | undefined => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) return value;
  }
  return undefined;
};

/**
 * Display name of a node. The IDE-local shape uses `label`, the real core
 * shape uses `name`.
 */
export const resolveBlueprintNodeName = (node: BlueprintNodeLike): string | undefined =>
  firstNonEmpty(node.label, node.name);

/**
 * Description of a node. The IDE-local shape uses `description`, the real
 * core shape uses `summary`.
 */
export const resolveBlueprintNodeSummary = (node: BlueprintNodeLike): string | undefined =>
  firstNonEmpty(node.description, node.summary);

/** Pretty JSON, the `json` export format. */
export const blueprintToJson = (nodes: BlueprintNode[]): string => JSON.stringify(nodes, null, 2);

/**
 * Markdown export. Each node becomes `## <name>` followed by its description.
 * A missing name or description is omitted rather than printed as
 * "undefined".
 */
export const blueprintToMarkdown = (nodes: BlueprintNode[]): string =>
  nodes
    .map(node => {
      const raw = node as BlueprintNodeLike;
      const name = resolveBlueprintNodeName(raw);
      const summary = resolveBlueprintNodeSummary(raw);
      if (name === undefined && summary === undefined) return '';
      if (name === undefined) return summary as string;
      return `## ${name}\n${summary ?? ''}`;
    })
    .filter(text => text.length > 0)
    .join('\n\n');

// ── YAML ───────────────────────────────────────────────────────────────────
// A small, dependency-free YAML writer. The package must not gain a runtime
// dependency just to serialise a handful of nodes, and the subset needed
// here is small: a top-level mapping of node id -> node, node fields as
// indented sub-keys, and collections rendered inline as flow sequences and
// flow mappings.

// Plain (unquoted) scalars may not contain these characters, and must not
// start with one that YAML treats as an indicator.
const YAML_PLAIN_SCALAR = /^[A-Za-z0-9_][A-Za-z0-9_ ./+@-]*$/;
// Words YAML would coerce to a non-string type.
const YAML_RESERVED_WORD = /^(?:y|n|yes|no|true|false|on|off|null|~)$/i;
// Numbers YAML would coerce to a number: decimals, sexagesimal-free
// exponents, and the YAML 1.1/1.2 hex, octal and binary forms.
const YAML_NUMERIC = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/;
const YAML_RADIX_NUMBER = /^[-+]?0(?:x[0-9a-fA-F]+|o[0-7]+|b[01]+)$/;
const YAML_UNDERSCORE_NUMBER = /^[-+]?\d[\d_]*$/;

/** Quote a string as a YAML double-quoted scalar. */
const yamlQuote = (value: string): string => {
  let out = '"';
  for (const char of value) {
    const code = char.codePointAt(0) as number;
    if (char === '"') out += '\\"';
    else if (char === '\\') out += '\\\\';
    else if (char === '\n') out += '\\n';
    else if (char === '\r') out += '\\r';
    else if (char === '\t') out += '\\t';
    else if (code < 0x20 || code === 0x7f) out += `\\x${code.toString(16).padStart(2, '0')}`;
    else out += char;
  }
  return `${out}"`;
};

/** Render a string as a YAML scalar, quoting it when a plain scalar would change its meaning. */
const yamlString = (value: string): string => {
  if (value.length === 0) return '""';
  if (value !== value.trim()) return yamlQuote(value);
  if (!YAML_PLAIN_SCALAR.test(value)) return yamlQuote(value);
  if (YAML_RESERVED_WORD.test(value)) return yamlQuote(value);
  if (YAML_NUMERIC.test(value)) return yamlQuote(value);
  if (YAML_RADIX_NUMBER.test(value)) return yamlQuote(value);
  if (YAML_UNDERSCORE_NUMBER.test(value)) return yamlQuote(value);
  return value;
};

/** Render a number as a YAML scalar. */
const yamlNumber = (value: number): string => {
  if (!Number.isFinite(value)) return yamlQuote(String(value));
  const text = String(value);
  if (!text.includes('e') && !text.includes('E')) return text;
  // Exponential notation such as "1e+21" is not a YAML float - the YAML
  // float grammar requires a decimal point - so force one into the mantissa.
  const [mantissa, exponent] = value.toExponential().split('e');
  return `${mantissa.includes('.') ? mantissa : `${mantissa}.0`}e${exponent}`;
};

/** Render any value as an inline (flow) YAML scalar or collection. */
const yamlFlowValue = (value: unknown): string => {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return yamlNumber(value);
  if (typeof value === 'string') return yamlString(value);
  if (Array.isArray(value)) return `[${value.map(yamlFlowValue).join(', ')}]`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([, entry]) => entry !== undefined
    );
    if (entries.length === 0) return '{}';
    return `{${entries
      .map(([key, entry]) => `${yamlString(key)}: ${yamlFlowValue(entry)}`)
      .join(', ')}}`;
  }
  return yamlQuote(String(value));
};

/**
 * Canonical YAML fields of a node. The real core field names are the output
 * keys; the values are resolved from either node shape.
 */
const blueprintNodeEntries = (node: BlueprintNodeLike): Array<[string, unknown]> => {
  const entries: Array<[string, unknown]> = [];
  const add = (key: string, value: unknown): void => {
    if (value === undefined || value === null) return;
    entries.push([key, value]);
  };

  add('id', node.id);
  add('kind', firstNonEmpty(node.kind, node.type));
  add('name', firstNonEmpty(node.name, node.label));
  add('summary', firstNonEmpty(node.summary, node.description));
  add('path', node.path);
  add('ownerId', node.ownerId);
  add('signature', node.signature);
  add('status', node.status);
  add('position', node.position);
  add('data', node.data);
  add('contract', node.contract);
  add('sourceRefs', node.sourceRefs);
  add('generatedRefs', node.generatedRefs);
  add('traceRefs', node.traceRefs);
  add('traceState', node.traceState);
  add('specDraft', node.specDraft);
  add('implementationDraft', node.implementationDraft);
  add('lastVerification', node.lastVerification);
  add('mcpServers', node.mcpServers);

  return entries;
};

/**
 * YAML export. The document is a mapping of node id -> node, with the node's
 * fields as indented sub-keys and collection values inline.
 */
export const blueprintToYaml = (nodes: BlueprintNode[]): string => {
  if (nodes.length === 0) return '{}';

  const usedKeys = new Set<string>();
  const blocks = nodes.map((node, index) => {
    const raw = node as BlueprintNodeLike;
    const baseKey = firstNonEmpty(raw.id) ?? `node-${index + 1}`;
    let key = baseKey;
    let suffix = 2;
    while (usedKeys.has(key)) key = `${baseKey}-${suffix++}`;
    usedKeys.add(key);

    const lines = [`${yamlString(key)}:`];
    for (const [field, value] of blueprintNodeEntries(raw)) {
      lines.push(`  ${yamlString(field)}: ${yamlFlowValue(value)}`);
    }
    return lines.join('\n');
  });

  return blocks.join('\n');
};

export function createCodeflowCore(): CodeflowCore {
  return {
    async analyze(path) {
      return {
        path,
        files: 0,
        totalLines: 0,
        languageBreakdown: {},
        issues: [],
        timestamp: Date.now(),
      };
    },
    async generateBlueprint(spec) {
      return spec.nodes || [];
    },
    async detectConflicts(projectPath) {
      return [];
    },
    exportBlueprint(nodes, format) {
      if (format === 'json') return blueprintToJson(nodes);
      if (format === 'markdown') return blueprintToMarkdown(nodes);
      if (format === 'yaml') return blueprintToYaml(nodes);
      return blueprintToJson(nodes);
    },
  };
}
