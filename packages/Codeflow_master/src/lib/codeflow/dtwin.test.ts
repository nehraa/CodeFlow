import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { getDigitalTwin } from './dtwin';
import type { TwinNode } from '@/types/codeflow-dtwin';

const makeTwinNode = (type = 'service'): Omit<TwinNode, 'id'> => ({
  type,
  label: `${type} node`,
  state: { running: false },
  connections: [],
});

// The digital twin engine is a module-level singleton, so its state carries
// over between tests in this file. Every assertion below is therefore scoped
// to the entities a test creates rather than to the whole engine.
const BASE_TIME = new Date('2026-01-01T00:00:00.000Z').getTime();

describe('getDigitalTwin', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    // The clock is frozen for the whole file: every snapshot is therefore
    // created within the same millisecond, which is exactly the case the
    // snapshot id has to survive.
    jest.setSystemTime(BASE_TIME);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns the same engine instance on every call', () => {
    const first = getDigitalTwin();
    const second = getDigitalTwin();

    expect(first).toBe(second);
  });

  describe('addNode', () => {
    it('returns the created node with a generated id', () => {
      const twin = getDigitalTwin();

      const node = twin.addNode(makeTwinNode());

      expect(node.id.length).toBeGreaterThan(0);
      expect(node.type).toBe('service');
    });

    it('keeps the node in the engine', () => {
      const twin = getDigitalTwin();

      const node = twin.addNode(makeTwinNode());

      expect(twin.getNode(node.id)?.id).toBe(node.id);
    });

    it('adds the node to the full node list', () => {
      const twin = getDigitalTwin();
      const before = twin.getAllNodes().length;

      twin.addNode(makeTwinNode());

      expect(twin.getAllNodes()).toHaveLength(before + 1);
    });
  });

  describe('removeNode', () => {
    it('removes the node from the engine', () => {
      const twin = getDigitalTwin();
      const node = twin.addNode(makeTwinNode());

      twin.removeNode(node.id);

      expect(twin.getNode(node.id)).toBeUndefined();
    });

    it('removes connections that reference the removed node', () => {
      const twin = getDigitalTwin();
      const source = twin.addNode(makeTwinNode('source'));
      const target = twin.addNode(makeTwinNode('target'));
      twin.connect(source.id, target.id);

      twin.removeNode(target.id);

      const remaining = twin.getConnections().filter((c) => c.sourceId === target.id || c.targetId === target.id);
      expect(remaining).toHaveLength(0);
    });

    it('does nothing for an unknown node', () => {
      const twin = getDigitalTwin();

      expect(() => twin.removeNode('does-not-exist')).not.toThrow();
    });
  });

  describe('updateNodeState', () => {
    it('merges the supplied state into the node', () => {
      const twin = getDigitalTwin();
      const node = twin.addNode(makeTwinNode());

      twin.updateNodeState(node.id, { running: true });

      expect(twin.getNode(node.id)?.state).toEqual({ running: true });
    });

    it('keeps the state keys that were not supplied', () => {
      const twin = getDigitalTwin();
      const node = twin.addNode({
        type: 'service',
        state: { running: false, count: 3 },
        connections: [],
      });

      twin.updateNodeState(node.id, { count: 4 });

      expect(twin.getNode(node.id)?.state).toEqual({ running: false, count: 4 });
    });

    it('does nothing for an unknown node', () => {
      const twin = getDigitalTwin();

      expect(() => twin.updateNodeState('does-not-exist', { a: 1 })).not.toThrow();
    });
  });

  describe('connect', () => {
    it('creates a connection between the two nodes', () => {
      const twin = getDigitalTwin();
      const source = twin.addNode(makeTwinNode('source'));
      const target = twin.addNode(makeTwinNode('target'));

      const connection = twin.connect(source.id, target.id);

      expect(connection.sourceId).toBe(source.id);
      expect(connection.targetId).toBe(target.id);
      expect(connection.type).toBe('data');
      expect(connection.weight).toBe(1);
    });

    it('honours an explicit connection type', () => {
      const twin = getDigitalTwin();
      const source = twin.addNode(makeTwinNode('source'));
      const target = twin.addNode(makeTwinNode('target'));

      const connection = twin.connect(source.id, target.id, 'control');

      expect(connection.type).toBe('control');
    });

    it('adds the connection id to the source node', () => {
      const twin = getDigitalTwin();
      const source = twin.addNode(makeTwinNode('source'));
      const target = twin.addNode(makeTwinNode('target'));

      const connection = twin.connect(source.id, target.id);

      expect(twin.getNode(source.id)?.connections).toContain(connection.id);
    });

    it('creates the connection even when the target does not exist', () => {
      const twin = getDigitalTwin();
      const source = twin.addNode(makeTwinNode('source'));

      const connection = twin.connect(source.id, 'missing-target');

      expect(connection.targetId).toBe('missing-target');
      expect(twin.getConnections().map((c) => c.id)).toContain(connection.id);
    });
  });

  describe('disconnect', () => {
    it('removes the connection', () => {
      const twin = getDigitalTwin();
      const source = twin.addNode(makeTwinNode('source'));
      const target = twin.addNode(makeTwinNode('target'));
      const connection = twin.connect(source.id, target.id);

      twin.disconnect(connection.id);

      expect(twin.getConnections().map((c) => c.id)).not.toContain(connection.id);
    });

    it('removes the connection id from the source node', () => {
      const twin = getDigitalTwin();
      const source = twin.addNode(makeTwinNode('source'));
      const target = twin.addNode(makeTwinNode('target'));
      const connection = twin.connect(source.id, target.id);

      twin.disconnect(connection.id);

      expect(twin.getNode(source.id)?.connections).not.toContain(connection.id);
    });

    it('does nothing for an unknown connection', () => {
      const twin = getDigitalTwin();

      expect(() => twin.disconnect('does-not-exist')).not.toThrow();
    });
  });

  describe('createSnapshot', () => {
    it('captures the current nodes', () => {
      const twin = getDigitalTwin();
      const node = twin.addNode(makeTwinNode());

      const snapshot = twin.createSnapshot('checkpoint');

      expect(snapshot.state.nodes.map((n) => n.id)).toContain(node.id);
      expect(snapshot.label).toBe('checkpoint');
    });

    it('adds the snapshot to the snapshot list', () => {
      const twin = getDigitalTwin();
      const before = twin.getSnapshots().length;

      twin.createSnapshot();

      expect(twin.getSnapshots()).toHaveLength(before + 1);
    });

    it('gives every snapshot a distinct id even within the same millisecond', () => {
      const twin = getDigitalTwin();

      const first = twin.createSnapshot('first');
      const second = twin.createSnapshot('second');

      expect(first.id).not.toBe(second.id);
      expect(twin.getSnapshots().map((s) => s.id)).toEqual(
        expect.arrayContaining([first.id, second.id])
      );
    });

    it('creates distinct ids for a burst of snapshots in the same millisecond', () => {
      const twin = getDigitalTwin();

      const ids = new Set<string>();
      for (let i = 0; i < 25; i++) {
        ids.add(twin.createSnapshot(`burst-${i}`).id);
      }

      expect(ids.size).toBe(25);
    });
  });

  describe('restoreSnapshot', () => {
    it('restores the nodes that were captured in the snapshot', () => {
      const twin = getDigitalTwin();
      const node = twin.addNode(makeTwinNode());
      const snapshot = twin.createSnapshot();

      twin.removeNode(node.id);
      twin.restoreSnapshot(snapshot.id);

      expect(twin.getNode(node.id)).toBeDefined();
    });

    it('does nothing for an unknown snapshot', () => {
      const twin = getDigitalTwin();

      expect(() => twin.restoreSnapshot('does-not-exist')).not.toThrow();
    });
  });

  describe('deleteSnapshot', () => {
    it('removes the snapshot from the list', () => {
      const twin = getDigitalTwin();
      const snapshot = twin.createSnapshot();

      twin.deleteSnapshot(snapshot.id);

      expect(twin.getSnapshots().map((s) => s.id)).not.toContain(snapshot.id);
    });
  });
});
