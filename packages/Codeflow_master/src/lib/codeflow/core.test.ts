import { describe, expect, it } from '@jest/globals';

import { detectConflicts, exportBlueprint } from './core';
import type { BlueprintNode } from '@/types/codeflow-core';

const makeNode = (id: string, label: string, description?: string): BlueprintNode => ({
  id,
  type: 'module',
  label,
  description,
});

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
  });

  describe('yaml format', () => {
    it('falls back to compact JSON rather than emitting YAML', async () => {
      const nodes = [makeNode('n1', 'Auth')];

      const output = await exportBlueprint(nodes, 'yaml');

      expect(output).toBe(JSON.stringify(nodes));
    });
  });
});

describe('detectConflicts', () => {
  it('returns an empty list', async () => {
    const conflicts = await detectConflicts('/tmp/some-project');

    expect(conflicts).toEqual([]);
  });
});
