import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { createProjectStore, getSessionStorage, useSessionStore } from './store';
import type { PendingApproval } from '@/types/codeflow-store';

const pendingApproval = (id: string): PendingApproval => ({
  id,
  type: 'code',
  content: `content for ${id}`,
  status: 'pending',
  createdAt: 1_700_000_000_000,
});

const resetSessionStore = () => {
  useSessionStore.setState({
    checkpoints: [],
    pendingApprovals: [],
    approvedItems: [],
  });
};

describe('useSessionStore', () => {
  beforeEach(() => {
    resetSessionStore();
  });

  describe('addCheckpoint', () => {
    it('returns a generated checkpoint id', () => {
      const id = useSessionStore.getState().addCheckpoint({ some: 'data' });

      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(0);
    });

    it('appends the checkpoint to the checkpoints list', () => {
      useSessionStore.getState().addCheckpoint({ some: 'data' });

      expect(useSessionStore.getState().checkpoints).toHaveLength(1);
    });

    it('stores the payload verbatim', () => {
      const payload = { nested: { value: 42 }, list: [1, 2, 3] };

      useSessionStore.getState().addCheckpoint(payload);

      expect(useSessionStore.getState().checkpoints[0].data).toEqual(payload);
    });

    it('stores the optional label', () => {
      useSessionStore.getState().addCheckpoint({ a: 1 }, 'my label');

      expect(useSessionStore.getState().checkpoints[0].label).toBe('my label');
    });

    it('leaves the label undefined when it is not supplied', () => {
      useSessionStore.getState().addCheckpoint({ a: 1 });

      expect(useSessionStore.getState().checkpoints[0].label).toBeUndefined();
    });

    it('stamps the checkpoint with a numeric timestamp', () => {
      const before = Date.now();

      useSessionStore.getState().addCheckpoint({ a: 1 });

      const { timestamp } = useSessionStore.getState().checkpoints[0];
      expect(typeof timestamp).toBe('number');
      expect(timestamp).toBeGreaterThanOrEqual(before);
    });

    it('generates a distinct id for every checkpoint', () => {
      const ids = new Set<string>();
      for (let i = 0; i < 25; i++) {
        ids.add(useSessionStore.getState().addCheckpoint({ i }));
      }

      expect(ids.size).toBe(25);
    });

    it('keeps checkpoints in insertion order', () => {
      useSessionStore.getState().addCheckpoint({ order: 1 });
      useSessionStore.getState().addCheckpoint({ order: 2 });
      useSessionStore.getState().addCheckpoint({ order: 3 });

      expect(useSessionStore.getState().checkpoints.map((c) => c.data.order)).toEqual([1, 2, 3]);
    });
  });

  describe('getCheckpoint', () => {
    it('finds a checkpoint by its id', () => {
      const id = useSessionStore.getState().addCheckpoint({ a: 1 }, 'label');

      const found = useSessionStore.getState().getCheckpoint(id);

      expect(found).toBeDefined();
      expect(found?.id).toBe(id);
      expect(found?.label).toBe('label');
    });

    it('returns undefined for an unknown id', () => {
      expect(useSessionStore.getState().getCheckpoint('nope')).toBeUndefined();
    });
  });

  describe('getCheckpointsByTag', () => {
    it('returns an empty list when no checkpoint carries the tag', () => {
      useSessionStore.getState().addCheckpoint({ a: 1 });

      expect(useSessionStore.getState().getCheckpointsByTag('release')).toEqual([]);
    });

    it('returns only the checkpoints that carry the tag', () => {
      useSessionStore.setState({
        checkpoints: [
          { id: 'c1', timestamp: 1, data: {}, metadata: { tags: ['release'] } },
          { id: 'c2', timestamp: 2, data: {}, metadata: { tags: ['wip'] } },
          { id: 'c3', timestamp: 3, data: {}, metadata: { tags: ['release', 'wip'] } },
        ],
      });

      const tagged = useSessionStore.getState().getCheckpointsByTag('release');

      expect(tagged.map((c) => c.id)).toEqual(['c1', 'c3']);
    });

    it('ignores checkpoints that have no metadata', () => {
      useSessionStore.setState({
        checkpoints: [
          { id: 'c1', timestamp: 1, data: {} },
          { id: 'c2', timestamp: 2, data: {}, metadata: { tags: ['release'] } },
        ],
      });

      expect(useSessionStore.getState().getCheckpointsByTag('release').map((c) => c.id)).toEqual(['c2']);
    });
  });

  describe('approveItem', () => {
    it('moves a pending item into the approved list', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });

      useSessionStore.getState().approveItem('p1');

      expect(useSessionStore.getState().approvedItems).toHaveLength(1);
      expect(useSessionStore.getState().approvedItems[0].id).toBe('p1');
    });

    it('removes the approved item from the pending list', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });

      useSessionStore.getState().approveItem('p1');

      expect(useSessionStore.getState().pendingApprovals).toHaveLength(0);
    });

    it('copies the type and content of the approved item', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });

      useSessionStore.getState().approveItem('p1');

      expect(useSessionStore.getState().approvedItems[0].type).toBe('code');
      expect(useSessionStore.getState().approvedItems[0].content).toBe('content for p1');
    });

    it('stamps the approved item with an approval timestamp', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });

      useSessionStore.getState().approveItem('p1');

      expect(typeof useSessionStore.getState().approvedItems[0].approvedAt).toBe('number');
    });

    it('ignores an id that is not pending', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });

      useSessionStore.getState().approveItem('not-pending');

      expect(useSessionStore.getState().approvedItems).toHaveLength(0);
      expect(useSessionStore.getState().pendingApprovals).toHaveLength(1);
    });

    it('leaves other pending items untouched', () => {
      useSessionStore.setState({
        pendingApprovals: [pendingApproval('p1'), pendingApproval('p2')],
      });

      useSessionStore.getState().approveItem('p1');

      expect(useSessionStore.getState().pendingApprovals.map((p) => p.id)).toEqual(['p2']);
    });
  });

  describe('rejectItem', () => {
    it('removes the item from the pending list', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });

      useSessionStore.getState().rejectItem('p1');

      expect(useSessionStore.getState().pendingApprovals).toHaveLength(0);
    });

    it('does not add the rejected item to the approved list', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });

      useSessionStore.getState().rejectItem('p1');

      expect(useSessionStore.getState().approvedItems).toHaveLength(0);
    });

    it('ignores an id that is not pending', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });

      useSessionStore.getState().rejectItem('not-pending');

      expect(useSessionStore.getState().pendingApprovals).toHaveLength(1);
    });
  });

  describe('clearCheckpoints', () => {
    it('removes every checkpoint', () => {
      useSessionStore.getState().addCheckpoint({ a: 1 });
      useSessionStore.getState().addCheckpoint({ b: 2 });

      useSessionStore.getState().clearCheckpoints();

      expect(useSessionStore.getState().checkpoints).toHaveLength(0);
    });

    it('keeps the pending and approved lists intact', () => {
      useSessionStore.setState({
        pendingApprovals: [pendingApproval('p1')],
      });
      useSessionStore.getState().addCheckpoint({ a: 1 });

      useSessionStore.getState().clearCheckpoints();

      expect(useSessionStore.getState().pendingApprovals).toHaveLength(1);
    });
  });

  describe('clearAll', () => {
    it('removes checkpoints, pending approvals and approved items', () => {
      useSessionStore.setState({ pendingApprovals: [pendingApproval('p1')] });
      useSessionStore.getState().addCheckpoint({ a: 1 });
      useSessionStore.getState().approveItem('p1');

      useSessionStore.getState().clearAll();

      const state = useSessionStore.getState();
      expect(state.checkpoints).toHaveLength(0);
      expect(state.pendingApprovals).toHaveLength(0);
      expect(state.approvedItems).toHaveLength(0);
    });
  });
});

describe('getSessionStorage', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('saves and loads a value', () => {
    const storage = getSessionStorage();

    storage.save('key', { a: 1, b: 'two' });

    expect(storage.load('key')).toEqual({ a: 1, b: 'two' });
  });

  it('returns null when the key was never saved', () => {
    const storage = getSessionStorage();

    expect(storage.load('missing')).toBeNull();
  });

  it('returns null after the key is removed', () => {
    const storage = getSessionStorage();
    storage.save('key', { a: 1 });

    storage.remove('key');

    expect(storage.load('key')).toBeNull();
  });

  it('round-trips primitive values', () => {
    const storage = getSessionStorage();

    storage.save('number', 0);
    storage.save('boolean', false);
    storage.save('string', 'hello');

    expect(storage.load('number')).toBe(0);
    expect(storage.load('boolean')).toBe(false);
    expect(storage.load('string')).toBe('hello');
  });

  it('overwrites a previously saved value', () => {
    const storage = getSessionStorage();
    storage.save('key', { version: 1 });

    storage.save('key', { version: 2 });

    expect(storage.load('key')).toEqual({ version: 2 });
  });

  it('stores the value as JSON in session storage', () => {
    const storage = getSessionStorage();

    storage.save('key', { a: 1 });

    expect(window.sessionStorage.getItem('key')).toBe('{"a":1}');
  });

  it('keeps separate keys independent', () => {
    const storage = getSessionStorage();
    storage.save('a', 'value-a');
    storage.save('b', 'value-b');

    expect(storage.load('a')).toBe('value-a');
    expect(storage.load('b')).toBe('value-b');
  });

  it('returns null for a corrupt value instead of throwing', () => {
    const storage = getSessionStorage();
    window.sessionStorage.setItem('corrupt', '{not valid json');

    expect(() => storage.load('corrupt')).not.toThrow();
    expect(storage.load('corrupt')).toBeNull();
  });

  it('returns null for a value that is not valid JSON', () => {
    const storage = getSessionStorage();
    window.sessionStorage.setItem('corrupt', 'undefined');

    expect(storage.load('corrupt')).toBeNull();
  });

  it('does not swallow errors raised while saving', () => {
    const storage = getSessionStorage();
    const setItem = jest.spyOn(Storage.prototype, 'setItem');
    setItem.mockImplementation(() => {
      throw new Error('quota exceeded');
    });

    try {
      expect(() => storage.save('key', { a: 1 })).toThrow('quota exceeded');
    } finally {
      setItem.mockRestore();
    }
  });

  it('does not throw when removing a key that does not exist', () => {
    const storage = getSessionStorage();

    expect(() => storage.remove('missing')).not.toThrow();
  });
});

describe('createProjectStore', () => {
  it('creates a store with the same shape as the session store', () => {
    const projectStore = createProjectStore('proj-shape');

    expect(projectStore.getState().checkpoints).toEqual([]);
    expect(projectStore.getState().pendingApprovals).toEqual([]);
    expect(projectStore.getState().approvedItems).toEqual([]);
  });

  it('tags every checkpoint with the project id', () => {
    const projectStore = createProjectStore('proj-tags');

    projectStore.getState().addCheckpoint({ a: 1 });

    expect(projectStore.getState().checkpoints[0].metadata?.projectId).toBe('proj-tags');
  });

  it('keeps project checkpoints separate from the shared session store', () => {
    resetSessionStore();
    const projectStore = createProjectStore('proj-isolated');

    projectStore.getState().addCheckpoint({ a: 1 });
    useSessionStore.getState().addCheckpoint({ b: 2 });

    expect(projectStore.getState().checkpoints).toHaveLength(1);
    expect(useSessionStore.getState().checkpoints).toHaveLength(1);
    expect(projectStore.getState().checkpoints[0].data).toEqual({ a: 1 });
    expect(useSessionStore.getState().checkpoints[0].data).toEqual({ b: 2 });
  });

  it('persists under a project-scoped storage key', () => {
    const projectStore = createProjectStore('proj-persist');
    projectStore.getState().addCheckpoint({ a: 1 });

    expect(window.localStorage.getItem('codeflow-session-proj-persist')).toContain('proj-persist');
  });
});
