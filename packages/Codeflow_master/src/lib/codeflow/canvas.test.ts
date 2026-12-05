import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import type { Edge, Node } from '@xyflow/react';

import { useCanvasActions, useCanvasStore } from './canvas';

const makeNode = (id: string): Node => ({
  id,
  type: 'default',
  position: { x: 0, y: 0 },
  data: {},
});

const makeEdge = (id: string): Edge => ({
  id,
  source: 'a',
  target: 'b',
});

const resetCanvasStore = () => {
  useCanvasStore.setState({
    nodes: [],
    edges: [],
    selectedNode: null,
    zoom: 1,
    history: [],
    historyIndex: -1,
  });
};

describe('useCanvasStore', () => {
  beforeEach(() => {
    resetCanvasStore();
  });

  describe('initial state', () => {
    it('starts with no nodes and no edges', () => {
      const state = useCanvasStore.getState();

      expect(state.nodes).toEqual([]);
      expect(state.edges).toEqual([]);
    });

    it('starts with no selected node and a zoom of one', () => {
      const state = useCanvasStore.getState();

      expect(state.selectedNode).toBeNull();
      expect(state.zoom).toBe(1);
    });

    it('starts with an empty history positioned before the first entry', () => {
      const state = useCanvasStore.getState();

      expect(state.history).toHaveLength(0);
      expect(state.historyIndex).toBe(-1);
    });

    it('cannot undo or redo at the start', () => {
      const state = useCanvasStore.getState();

      expect(state.canUndo()).toBe(false);
      expect(state.canRedo()).toBe(false);
    });
  });

  describe('setNodes', () => {
    it('replaces the node list', () => {
      useCanvasStore.getState().setNodes([makeNode('a'), makeNode('b')]);

      expect(useCanvasStore.getState().nodes.map((n) => n.id)).toEqual(['a', 'b']);
    });

    it('records a history entry', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);

      expect(useCanvasStore.getState().history).toHaveLength(1);
    });

    it('advances the history index', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);

      expect(useCanvasStore.getState().historyIndex).toBe(0);
    });

    it('cannot be undone after a single change', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);

      expect(useCanvasStore.getState().canUndo()).toBe(false);
    });
  });

  describe('setEdges', () => {
    it('replaces the edge list', () => {
      useCanvasStore.getState().setEdges([makeEdge('e1')]);

      expect(useCanvasStore.getState().edges.map((e) => e.id)).toEqual(['e1']);
    });

    it('records a history entry', () => {
      useCanvasStore.getState().setEdges([makeEdge('e1')]);

      expect(useCanvasStore.getState().history).toHaveLength(1);
    });
  });

  describe('history', () => {
    it('grows by one entry per state change', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setNodes([makeNode('b')]);

      expect(useCanvasStore.getState().history).toHaveLength(2);
      expect(useCanvasStore.getState().historyIndex).toBe(1);
    });

    it('can be undone once more than one change has been recorded', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setNodes([makeNode('b')]);

      expect(useCanvasStore.getState().canUndo()).toBe(true);
    });

    it('caps the history at fifty entries', () => {
      for (let i = 0; i < 60; i++) {
        useCanvasStore.getState().setNodes([makeNode(`n${i}`)]);
      }

      expect(useCanvasStore.getState().history).toHaveLength(50);
      expect(useCanvasStore.getState().historyIndex).toBe(49);
    });

    it('does not record selection or zoom changes', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      const historyLength = useCanvasStore.getState().history.length;

      useCanvasStore.getState().selectNode('a');
      useCanvasStore.getState().setZoom(2.5);

      expect(useCanvasStore.getState().history).toHaveLength(historyLength);
    });

    it('drops the redo branch when a new change is recorded after an undo', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setNodes([makeNode('b')]);
      useCanvasStore.getState().undo();

      useCanvasStore.getState().setNodes([makeNode('c')]);

      expect(useCanvasStore.getState().history).toHaveLength(2);
      expect(useCanvasStore.getState().canRedo()).toBe(false);
    });
  });

  describe('undo', () => {
    it('restores the previous node list', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setNodes([makeNode('b')]);

      useCanvasStore.getState().undo();

      expect(useCanvasStore.getState().nodes.map((n) => n.id)).toEqual(['a']);
    });

    it('rewinds the history index', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setNodes([makeNode('b')]);

      useCanvasStore.getState().undo();

      expect(useCanvasStore.getState().historyIndex).toBe(0);
    });

    it('restores the previous edge list alongside the nodes', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setEdges([makeEdge('e1')]);

      useCanvasStore.getState().undo();

      expect(useCanvasStore.getState().edges).toEqual([]);
      expect(useCanvasStore.getState().nodes.map((n) => n.id)).toEqual(['a']);
    });

    it('is a no-op when there is nothing to undo', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);

      useCanvasStore.getState().undo();

      expect(useCanvasStore.getState().nodes.map((n) => n.id)).toEqual(['a']);
      expect(useCanvasStore.getState().historyIndex).toBe(0);
    });

    it('makes a redo available', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setNodes([makeNode('b')]);

      useCanvasStore.getState().undo();

      expect(useCanvasStore.getState().canRedo()).toBe(true);
    });
  });

  describe('redo', () => {
    it('reapplies the undone node list', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setNodes([makeNode('b')]);
      useCanvasStore.getState().undo();

      useCanvasStore.getState().redo();

      expect(useCanvasStore.getState().nodes.map((n) => n.id)).toEqual(['b']);
    });

    it('advances the history index again', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);
      useCanvasStore.getState().setNodes([makeNode('b')]);
      useCanvasStore.getState().undo();

      useCanvasStore.getState().redo();

      expect(useCanvasStore.getState().historyIndex).toBe(1);
    });

    it('is a no-op when there is nothing to redo', () => {
      useCanvasStore.getState().setNodes([makeNode('a')]);

      useCanvasStore.getState().redo();

      expect(useCanvasStore.getState().nodes.map((n) => n.id)).toEqual(['a']);
      expect(useCanvasStore.getState().historyIndex).toBe(0);
    });
  });

  describe('selectNode', () => {
    it('stores the selected node id', () => {
      useCanvasStore.getState().selectNode('node-7');

      expect(useCanvasStore.getState().selectedNode).toBe('node-7');
    });

    it('clears the selection when given null', () => {
      useCanvasStore.getState().selectNode('node-7');

      useCanvasStore.getState().selectNode(null);

      expect(useCanvasStore.getState().selectedNode).toBeNull();
    });
  });

  describe('setZoom', () => {
    it('stores the zoom level', () => {
      useCanvasStore.getState().setZoom(1.75);

      expect(useCanvasStore.getState().zoom).toBe(1.75);
    });

    it('accepts a zoom of zero', () => {
      useCanvasStore.getState().setZoom(0);

      expect(useCanvasStore.getState().zoom).toBe(0);
    });
  });
});

describe('useCanvasActions', () => {
  beforeEach(() => {
    resetCanvasStore();
  });

  it('adds a node to the canvas', () => {
    const { result } = renderHook(() => useCanvasActions());

    act(() => {
      result.current.addNode(makeNode('added'));
    });

    expect(useCanvasStore.getState().nodes.map((n) => n.id)).toContain('added');
  });

  it('removes a node by id', () => {
    const { result } = renderHook(() => useCanvasActions());
    act(() => {
      result.current.addNode(makeNode('keep'));
    });
    act(() => {
      result.current.addNode(makeNode('drop'));
    });

    act(() => {
      result.current.removeNode('drop');
    });

    expect(useCanvasStore.getState().nodes.map((n) => n.id)).toEqual(['keep']);
  });

  it('preserves both mutations when two changes are batched into one act()', () => {
    // The actions resolve their next value against the live store state at
    // call time, so batching two mutations into a single act() no longer lets
    // the second one overwrite the first.
    const { result } = renderHook(() => useCanvasActions());

    act(() => {
      result.current.addNode(makeNode('keep'));
      result.current.addNode(makeNode('also-keep'));
    });

    expect(useCanvasStore.getState().nodes.map((n) => n.id)).toEqual([
      'keep',
      'also-keep',
    ]);
  });

  it('applies an update to a node batched with an add in one act()', () => {
    const { result } = renderHook(() => useCanvasActions());

    act(() => {
      result.current.addNode(makeNode('first'));
      result.current.addNode(makeNode('second'));
      result.current.updateNode('first', { position: { x: 7, y: 9 } });
    });

    const nodes = useCanvasStore.getState().nodes;
    expect(nodes.map((n) => n.id)).toEqual(['first', 'second']);
    expect(nodes.find((n) => n.id === 'first')?.position).toEqual({ x: 7, y: 9 });
  });

  it('preserves both edges when two edge changes are batched into one act()', () => {
    const { result } = renderHook(() => useCanvasActions());

    act(() => {
      result.current.addEdge(makeEdge('e-keep'));
      result.current.addEdge(makeEdge('e-also-keep'));
    });

    expect(useCanvasStore.getState().edges.map((e) => e.id)).toEqual([
      'e-keep',
      'e-also-keep',
    ]);
  });

  it('updates a node in place, keeping its id', () => {
    const { result } = renderHook(() => useCanvasActions());
    act(() => {
      result.current.addNode(makeNode('target'));
    });

    act(() => {
      result.current.updateNode('target', { position: { x: 10, y: 20 } });
    });

    const node = useCanvasStore.getState().nodes.find((n) => n.id === 'target');
    expect(node?.position).toEqual({ x: 10, y: 20 });
  });

  it('leaves other nodes untouched when updating one', () => {
    const { result } = renderHook(() => useCanvasActions());
    act(() => {
      result.current.addNode(makeNode('a'));
    });
    act(() => {
      result.current.addNode(makeNode('b'));
    });

    act(() => {
      result.current.updateNode('a', { position: { x: 5, y: 5 } });
    });

    const other = useCanvasStore.getState().nodes.find((n) => n.id === 'b');
    expect(other?.position).toEqual({ x: 0, y: 0 });
  });

  it('adds an edge to the canvas', () => {
    const { result } = renderHook(() => useCanvasActions());

    act(() => {
      result.current.addEdge(makeEdge('e-added'));
    });

    expect(useCanvasStore.getState().edges.map((e) => e.id)).toEqual(['e-added']);
  });

  it('removes an edge by id', () => {
    const { result } = renderHook(() => useCanvasActions());
    act(() => {
      result.current.addEdge(makeEdge('e-keep'));
    });
    act(() => {
      result.current.addEdge(makeEdge('e-drop'));
    });

    act(() => {
      result.current.removeEdge('e-drop');
    });

    expect(useCanvasStore.getState().edges.map((e) => e.id)).toEqual(['e-keep']);
  });

  it('clears both the nodes and the edges', () => {
    const { result } = renderHook(() => useCanvasActions());
    act(() => {
      result.current.addNode(makeNode('a'));
      result.current.addEdge(makeEdge('e1'));
    });

    act(() => {
      result.current.clearCanvas();
    });

    expect(useCanvasStore.getState().nodes).toEqual([]);
    expect(useCanvasStore.getState().edges).toEqual([]);
  });

  it('records an undoable history entry for every mutation', () => {
    const { result } = renderHook(() => useCanvasActions());

    act(() => {
      result.current.addNode(makeNode('a'));
      result.current.addNode(makeNode('b'));
    });

    expect(useCanvasStore.getState().canUndo()).toBe(true);
  });
});
