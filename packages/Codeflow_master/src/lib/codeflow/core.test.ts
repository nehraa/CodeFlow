import { describe, expect, it, jest } from '@jest/globals';
import path from 'node:path';

import { analyzeRepository, analyzeTypeScriptRepo, detectConflicts, exportBlueprint } from './core';
import type { BlueprintNode } from '@/types/codeflow-core';

// The upstream package's barrel also re-exports the tree-sitter analyzer,
// whose loader uses `import.meta` — a syntax error under Jest's CommonJS
// runtime, which would fail the whole suite before a single test ran. Only
// that loader is stubbed, and only for the languages this IDE's analysis
// covers; every other upstream module, the TypeScript analyzer included, is
// the real implementation.
jest.mock('@abhinav2203/codeflow-core', () => {
  const nodePath = jest.requireActual<typeof import('node:path')>('node:path');
  const distDir = nodePath.dirname(require.resolve('@abhinav2203/codeflow-core'));
  jest.doMock(nodePath.join(distDir, 'analyzer', 'tree-sitter-loader.js'), () => ({
    SUPPORTED_EXTENSIONS: new Set(['.ts', '.tsx', '.js', '.jsx']),
    getLanguageFromPath: () => null,
    createParser: async () => {
      throw new Error('tree-sitter grammars are unavailable under Jest');
    },
    loadLanguage: async () => {
      throw new Error('tree-sitter grammars are unavailable under Jest');
    },
    extensionToLanguage: () => null,
    resetLoader: () => undefined,
  }));
  return jest.requireActual('@abhinav2203/codeflow-core');
});

const makeNode = (id: string, label: string, description?: string): BlueprintNode => ({
  id,
  type: 'module',
  label,
  description,
});

/**
 * A node as produced by the real @abhinav2203/codeflow-core package, which
 * uses kind/name/summary instead of the IDE-local type/label/description.
 */
const makeCoreNode = (id: string, name: string, summary: string): BlueprintNode =>
  ({ id, kind: 'module', name, summary } as unknown as BlueprintNode);

// ── A minimal YAML reader ──────────────────────────────────────────────────
// The package must not take a YAML dependency just to test its own exporter,
// so this reads back the subset the exporter emits: a block mapping of node
// id -> mapping of fields, with collection values in inline flow style.
// Anything it does not understand throws, so an invalid document fails the
// test rather than being silently accepted.

type YamlValue = string | number | boolean | null | YamlValue[] | { [key: string]: YamlValue };

const unquote = (text: string): string => {
  if (text.length >= 2 && text.startsWith('"') && text.endsWith('"')) {
    return text
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
      .replace(/\\\\/g, '\\');
  }
  return text;
};

const splitTopLevel = (text: string, separator: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let quoted = false;
  let current = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      current += char;
      if (char === '"' && text[i - 1] !== '\\') quoted = false;
      continue;
    }
    if (char === '"') {
      quoted = true;
      current += char;
      continue;
    }
    if (char === '{' || char === '[') depth++;
    if (char === '}' || char === ']') depth--;
    if (char === separator && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts;
};

const parseScalar = (text: string): YamlValue => {
  const trimmed = text.trim();
  if (trimmed.startsWith('"')) return unquote(trimmed);
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return trimmed;
};

const parseFlow = (text: string): YamlValue => {
  const trimmed = text.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    const inner = trimmed.slice(1, -1).trim();
    const mapping: { [key: string]: YamlValue } = {};
    if (!inner) return mapping;
    for (const part of splitTopLevel(inner, ',')) {
      const index = part.indexOf(':');
      mapping[unquote(part.slice(0, index).trim())] = parseFlow(part.slice(index + 1));
    }
    return mapping;
  }
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevel(inner, ',').map(entry => parseFlow(entry));
  }
  return parseScalar(trimmed);
};

const splitKey = (text: string): { key: string; value: string } => {
  const trimmed = text.trim();
  if (trimmed.startsWith('"')) {
    let index = 1;
    while (index < trimmed.length) {
      if (trimmed[index] === '"' && trimmed[index - 1] !== '\\') break;
      index++;
    }
    return {
      key: unquote(trimmed.slice(0, index + 1)),
      value: trimmed.slice(index + 1).replace(/^:\s*/, ''),
    };
  }
  const index = trimmed.indexOf(':');
  return { key: trimmed.slice(0, index).trim(), value: trimmed.slice(index + 1).trim() };
};

const parseYaml = (source: string): Record<string, Record<string, YamlValue>> => {
  const document: Record<string, Record<string, YamlValue>> = {};
  let current: Record<string, YamlValue> | null = null;

  for (const line of source.split('\n')) {
    if (line.trim() === '') continue;
    const indent = line.length - line.trimStart().length;
    const trimmed = line.trim();

    if (indent === 0) {
      if (!trimmed.endsWith(':')) throw new Error(`expected a mapping key, got "${trimmed}"`);
      const key = unquote(trimmed.slice(0, -1).trim());
      current = {};
      document[key] = current;
      continue;
    }

    if (!current) throw new Error(`field "${trimmed}" appeared before any node`);
    const { key, value } = splitKey(trimmed);
    current[key] = parseFlow(value);
  }

  return document;
};

describe('exportBlueprint', () => {
  describe('json format', () => {
    it('produces parseable JSON', async () => {
      const nodes = [makeNode('n1', 'Auth')];

      const output = await exportBlueprint(nodes, 'json');

      expect(JSON.parse(output)).toEqual(nodes);
    });

    it('pretty prints the output', async () => {
      const nodes = [makeNode('n1', 'Auth')];

      const output = await exportBlueprint(nodes, 'json');

      expect(output).toContain('\n');
      expect(output).toContain('  ');
    });

    it('produces an empty array for an empty node list', async () => {
      const output = await exportBlueprint([], 'json');

      expect(JSON.parse(output)).toEqual([]);
    });
  });

  describe('markdown format', () => {
    it('renders each node as a heading with its description', async () => {
      const nodes = [makeNode('n1', 'Auth', 'Handles authentication')];

      const output = await exportBlueprint(nodes, 'markdown');

      expect(output).toBe('## Auth\nHandles authentication');
    });

    it('renders an empty description as an empty string', async () => {
      const nodes = [makeNode('n1', 'Auth')];

      const output = await exportBlueprint(nodes, 'markdown');

      expect(output).toBe('## Auth\n');
    });

    it('separates multiple nodes with a blank line', async () => {
      const nodes = [makeNode('n1', 'Auth', 'First'), makeNode('n2', 'Billing', 'Second')];

      const output = await exportBlueprint(nodes, 'markdown');

      expect(output).toBe('## Auth\nFirst\n\n## Billing\nSecond');
    });

    it('falls back to name and summary for a real core node', async () => {
      const nodes = [makeCoreNode('n1', 'Auth', 'Handles authentication')];

      const output = await exportBlueprint(nodes, 'markdown');

      expect(output).toContain('Auth');
      expect(output).toContain('Handles authentication');
      expect(output).not.toContain('undefined');
    });
  });

  describe('yaml format', () => {
    it('emits YAML rather than JSON', async () => {
      const nodes = [makeNode('n1', 'Auth', 'Handles authentication')];

      const output = await exportBlueprint(nodes, 'yaml');

      expect(output).not.toBe(JSON.stringify(nodes));
      expect(() => JSON.parse(output)).toThrow();
      expect(output).toContain('n1:');
    });

    it('round-trips the node id, kind and name', async () => {
      const nodes = [makeNode('n1', 'Auth', 'Handles authentication')];

      const output = await exportBlueprint(nodes, 'yaml');

      const document = parseYaml(output);
      expect(Object.keys(document)).toEqual(['n1']);
      expect(document.n1.id).toBe('n1');
      expect(document.n1.kind).toBe('module');
      expect(document.n1.name).toBe('Auth');
      expect(document.n1.summary).toBe('Handles authentication');
    });

    it('emits the real core field names for a real core node', async () => {
      const nodes = [makeCoreNode('n1', 'Auth', 'Handles authentication')];

      const output = await exportBlueprint(nodes, 'yaml');

      const document = parseYaml(output);
      expect(document.n1.id).toBe('n1');
      expect(document.n1.kind).toBe('module');
      expect(document.n1.name).toBe('Auth');
      expect(document.n1.summary).toBe('Handles authentication');
      expect(output).not.toContain('undefined');
    });

    it('writes one block per node', async () => {
      const nodes = [makeNode('n1', 'Auth'), makeNode('n2', 'Billing')];

      const output = await exportBlueprint(nodes, 'yaml');

      const document = parseYaml(output);
      expect(Object.keys(document)).toEqual(['n1', 'n2']);
      expect(document.n2.name).toBe('Billing');
    });

    it('renders position and data as inline flow collections', async () => {
      const nodes: BlueprintNode[] = [
        { id: 'n1', type: 'module', label: 'Auth', position: { x: 10, y: 20 }, data: { owner: 'core' } },
      ];

      const output = await exportBlueprint(nodes, 'yaml');

      const document = parseYaml(output);
      expect(document.n1.position).toEqual({ x: 10, y: 20 });
      expect(document.n1.data).toEqual({ owner: 'core' });
    });

    it('quotes values that YAML would otherwise coerce to another type', async () => {
      const nodes: BlueprintNode[] = [
        { id: 'n1', type: 'module', label: 'yes', description: '123' },
      ];

      const output = await exportBlueprint(nodes, 'yaml');

      const document = parseYaml(output);
      expect(document.n1.name).toBe('yes');
      expect(document.n1.summary).toBe('123');
    });
  });
});

describe('detectConflicts', () => {
  it('returns an empty list', async () => {
    const conflicts = await detectConflicts('/tmp/some-project');

    expect(conflicts).toEqual([]);
  });
});

describe('analyzeRepository', () => {
  // A path that cannot exist. The upstream analyzer rejects it, so the failure
  // must surface as a thrown error instead of an all-zero report — an
  // all-zero report is indistinguishable from "this repository is empty".
  const BAD_PATH = '/nonexistent/path/xyz';

  it('rejects rather than resolving with zeros', async () => {
    await expect(analyzeRepository(BAD_PATH)).rejects.toThrow();
  });

  it('names the repository path in the error', async () => {
    const error = await analyzeRepository(BAD_PATH).catch((thrown: unknown) => thrown);

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toContain(BAD_PATH);
  });
});

describe('analyzeTypeScriptRepo', () => {
  // A real directory of real TypeScript sources. The upstream analyzer walks
  // it and returns a blueprint graph, and the IDE has to turn that graph into
  // a repository report.
  const FIXTURE_REPO = path.resolve(
    __dirname,
    '..',
    '..',
    '..',
    'test-fixtures',
    'typescript-repo'
  );

  it('reports the files it found rather than an empty repository', async () => {
    const analysis = await analyzeTypeScriptRepo(FIXTURE_REPO);

    expect(analysis.files).toBeGreaterThan(0);
    expect(analysis.path).toBe(FIXTURE_REPO);
  });

  it('reports a non-zero line count', async () => {
    const analysis = await analyzeTypeScriptRepo(FIXTURE_REPO);

    expect(analysis.totalLines).toBeGreaterThan(0);
  });

  it('counts each analysed file once', async () => {
    const analysis = await analyzeTypeScriptRepo(FIXTURE_REPO);

    // The fixture holds two source files, and the analyzer emits a module node
    // per file plus class and function nodes for the same files. The file
    // count is the number of distinct files, not the number of nodes.
    expect(analysis.files).toBe(2);
  });

  it('breaks the files down by language', async () => {
    const analysis = await analyzeTypeScriptRepo(FIXTURE_REPO);

    expect(analysis.languageBreakdown).toEqual({ ts: 2 });
  });

  it('does not report issues for a healthy repository', async () => {
    const analysis = await analyzeTypeScriptRepo(FIXTURE_REPO);

    expect(analysis.issues).toEqual([]);
  });

  it('rejects rather than resolving with zeros', async () => {
    await expect(analyzeTypeScriptRepo('/nonexistent/path/xyz')).rejects.toThrow();
  });
});
