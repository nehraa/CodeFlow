import { describe, expect, it } from '@jest/globals';

import { TaskQueue, getAgentOrchestrator } from './agent';
import type { AgentEvent, AgentTask } from '@/types/codeflow-agent';

const makeTask = (id: string, overrides: Partial<AgentTask> = {}): AgentTask => ({
  id,
  type: 'code',
  description: `task ${id}`,
  input: null,
  status: 'pending',
  createdAt: 0,
  ...overrides,
});

describe('TaskQueue', () => {
  describe('empty queue', () => {
    it('dequeues undefined from an empty queue', () => {
      const queue = new TaskQueue();

      expect(queue.dequeue()).toBeUndefined();
    });

    it('peeks undefined from an empty queue', () => {
      const queue = new TaskQueue();

      expect(queue.peek()).toBeUndefined();
    });

    it('reports a size of zero', () => {
      const queue = new TaskQueue();

      expect(queue.size()).toBe(0);
    });

    it('stays empty after a dequeue on an empty queue', () => {
      const queue = new TaskQueue();

      queue.dequeue();

      expect(queue.size()).toBe(0);
    });
  });

  describe('enqueue and dequeue', () => {
    it('dequeues the task that was enqueued', () => {
      const queue = new TaskQueue();
      const task = makeTask('t1');

      queue.enqueue(task);

      expect(queue.dequeue()).toBe(task);
    });

    it('increases the size by one per enqueue', () => {
      const queue = new TaskQueue();

      queue.enqueue(makeTask('t1'));
      queue.enqueue(makeTask('t2'));

      expect(queue.size()).toBe(2);
    });

    it('decreases the size on dequeue', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('t1'));
      queue.enqueue(makeTask('t2'));

      queue.dequeue();

      expect(queue.size()).toBe(1);
    });

    it('dequeues tasks in first-in-first-out order when priorities are equal', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('first'));
      queue.enqueue(makeTask('second'));
      queue.enqueue(makeTask('third'));

      expect(queue.dequeue()?.id).toBe('first');
      expect(queue.dequeue()?.id).toBe('second');
      expect(queue.dequeue()?.id).toBe('third');
    });

    it('defaults the priority to zero', () => {
      const queue = new TaskQueue();

      queue.enqueue(makeTask('defaulted'));

      expect(queue.dequeue()?.id).toBe('defaulted');
    });

    it('orders a task with an explicit priority of zero the same as a defaulted task', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('explicit-zero'), 0);
      queue.enqueue(makeTask('defaulted'));

      expect(queue.dequeue()?.id).toBe('explicit-zero');
      expect(queue.dequeue()?.id).toBe('defaulted');
    });

    it('returns undefined once the queue is drained', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('only'));

      queue.dequeue();

      expect(queue.dequeue()).toBeUndefined();
      expect(queue.size()).toBe(0);
    });
  });

  describe('priority ordering', () => {
    it('dequeues the highest priority task first', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('low'), 1);
      queue.enqueue(makeTask('high'), 10);

      expect(queue.dequeue()?.id).toBe('high');
      expect(queue.dequeue()?.id).toBe('low');
    });

    it('sorts negative priorities below the default priority of zero', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('negative'), -5);
      queue.enqueue(makeTask('zero'));

      expect(queue.dequeue()?.id).toBe('zero');
      expect(queue.dequeue()?.id).toBe('negative');
    });

    it('keeps insertion order for tasks that share the same priority', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('tie-a'), 5);
      queue.enqueue(makeTask('tie-b'), 5);
      queue.enqueue(makeTask('tie-c'), 5);

      expect(queue.dequeue()?.id).toBe('tie-a');
      expect(queue.dequeue()?.id).toBe('tie-b');
      expect(queue.dequeue()?.id).toBe('tie-c');
    });

    it('dequeues in strict descending priority order', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('p1'), 1);
      queue.enqueue(makeTask('p3'), 3);
      queue.enqueue(makeTask('p2'), 2);

      expect(queue.dequeue()?.id).toBe('p3');
      expect(queue.dequeue()?.id).toBe('p2');
      expect(queue.dequeue()?.id).toBe('p1');
    });

    it('promotes a task enqueued later when it has a higher priority', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('first'), 1);
      queue.enqueue(makeTask('second'), 9);

      expect(queue.peek()?.id).toBe('second');
    });
  });

  describe('peek', () => {
    it('returns the task that dequeue would return without removing it', () => {
      const queue = new TaskQueue();
      const task = makeTask('peeked');
      queue.enqueue(task);

      expect(queue.peek()).toBe(task);
      expect(queue.size()).toBe(1);
    });

    it('returns the highest priority task', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('low'), 1);
      queue.enqueue(makeTask('high'), 7);

      expect(queue.peek()?.id).toBe('high');
    });

    it('keeps returning the same task until it is dequeued', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('peeked'));

      expect(queue.peek()?.id).toBe('peeked');
      expect(queue.peek()?.id).toBe('peeked');
      expect(queue.size()).toBe(1);
    });
  });

  describe('duplicate task ids', () => {
    it('accepts two tasks with the same id and keeps both', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('dup'));
      queue.enqueue(makeTask('dup'));

      expect(queue.size()).toBe(2);
    });

    it('dequeues both duplicated tasks', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('dup'));
      queue.enqueue(makeTask('dup'));

      expect(queue.dequeue()?.id).toBe('dup');
      expect(queue.dequeue()?.id).toBe('dup');
      expect(queue.dequeue()).toBeUndefined();
    });
  });

  describe('clear', () => {
    it('empties the queue', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('t1'));
      queue.enqueue(makeTask('t2'));

      queue.clear();

      expect(queue.size()).toBe(0);
      expect(queue.peek()).toBeUndefined();
      expect(queue.dequeue()).toBeUndefined();
    });

    it('leaves the queue usable after clearing', () => {
      const queue = new TaskQueue();
      queue.enqueue(makeTask('before'));
      queue.clear();

      queue.enqueue(makeTask('after'));

      expect(queue.size()).toBe(1);
      expect(queue.dequeue()?.id).toBe('after');
    });

    it('is a no-op on an already empty queue', () => {
      const queue = new TaskQueue();

      queue.clear();

      expect(queue.size()).toBe(0);
    });
  });

  describe('capacity', () => {
    it('has no upper bound on the number of queued tasks', () => {
      const queue = new TaskQueue();

      for (let i = 0; i < 1000; i++) {
        queue.enqueue(makeTask(`t${i}`), i);
      }

      expect(queue.size()).toBe(1000);
      expect(queue.peek()?.id).toBe('t999');
    });
  });
});

describe('getAgentOrchestrator', () => {
  it('returns the same orchestrator instance on every call', () => {
    const first = getAgentOrchestrator();
    const second = getAgentOrchestrator();

    expect(first).toBe(second);
  });

  describe('registerAgent', () => {
    it('registers an agent in the idle state with zero progress', () => {
      const orchestrator = getAgentOrchestrator();

      orchestrator.registerAgent('reg-1', 'Worker One');

      expect(orchestrator.getAgentStatus('reg-1')).toEqual({
        id: 'reg-1',
        name: 'Worker One',
        status: 'idle',
        progress: 0,
      });
    });

    it('lists a registered agent', () => {
      const orchestrator = getAgentOrchestrator();
      orchestrator.registerAgent('reg-2', 'Worker Two');

      expect(orchestrator.listAgents().map((a) => a.id)).toContain('reg-2');
    });

    it('returns undefined for an unknown agent id', () => {
      const orchestrator = getAgentOrchestrator();

      expect(orchestrator.getAgentStatus('never-registered')).toBeUndefined();
    });
  });

  describe('onEvent', () => {
    it('emits a status_change event when an agent is registered', () => {
      const orchestrator = getAgentOrchestrator();
      const events: AgentEvent[] = [];
      orchestrator.onEvent((event) => events.push(event));

      orchestrator.registerAgent('evt-1', 'Eventful');

      const emitted = events.find((e) => e.agentId === 'evt-1');
      expect(emitted).toBeDefined();
      expect(emitted?.type).toBe('status_change');
      expect(emitted?.data).toEqual({ status: 'idle' });
      expect(typeof emitted?.timestamp).toBe('number');
    });

    it('stops delivering events after the returned unsubscribe function is called', () => {
      const orchestrator = getAgentOrchestrator();
      const events: Array<{ agentId: string }> = [];
      const unsubscribe = orchestrator.onEvent((event) => events.push(event));

      orchestrator.registerAgent('evt-2', 'Before');
      const countBefore = events.length;

      unsubscribe();
      orchestrator.registerAgent('evt-3', 'After');

      expect(events.length).toBe(countBefore);
      expect(events.map((e) => e.agentId)).not.toContain('evt-3');
    });
  });

  describe('terminateAgent', () => {
    it('marks a terminated agent as terminated with zero progress', async () => {
      const orchestrator = getAgentOrchestrator();
      const events: AgentEvent[] = [];
      orchestrator.registerAgent('term-1', 'Terminable');
      orchestrator.onEvent((event) => events.push(event));

      await orchestrator.terminateAgent('term-1');

      const status = orchestrator.getAgentStatus('term-1');
      expect(status?.status).toBe('terminated');
      expect(status?.progress).toBe(0);

      const emitted = events.filter((e) => e.agentId === 'term-1');
      expect(emitted).toHaveLength(1);
      expect(emitted[0].type).toBe('status_change');
      expect(emitted[0].data).toEqual({ status: 'terminated' });
    });

    it('emits a status_change event with a terminated status', async () => {
      const orchestrator = getAgentOrchestrator();
      orchestrator.registerAgent('term-2', 'Terminable');
      const events: AgentEvent[] = [];
      orchestrator.onEvent((event) => events.push(event));

      await orchestrator.terminateAgent('term-2');

      const emitted = events.find((e) => e.agentId === 'term-2');
      expect(emitted?.data).toEqual({ status: 'terminated' });
    });

    it('does nothing for an unknown agent', async () => {
      const orchestrator = getAgentOrchestrator();

      await orchestrator.terminateAgent('does-not-exist');

      expect(orchestrator.getAgentStatus('does-not-exist')).toBeUndefined();
    });
  });

  describe('terminateAll', () => {
    it('marks every registered agent as terminated', async () => {
      const orchestrator = getAgentOrchestrator();
      orchestrator.registerAgent('all-1', 'One');
      orchestrator.registerAgent('all-2', 'Two');

      await orchestrator.terminateAll();

      expect(orchestrator.getAgentStatus('all-1')?.status).toBe('terminated');
      expect(orchestrator.getAgentStatus('all-2')?.status).toBe('terminated');
    });

    it('emits a single status_change event scoped to all agents', async () => {
      const orchestrator = getAgentOrchestrator();
      const events: AgentEvent[] = [];
      orchestrator.onEvent((event) => events.push(event));

      await orchestrator.terminateAll();

      const emitted = events.filter((e) => e.agentId === 'all');
      expect(emitted).toHaveLength(1);
      expect(emitted[0].data).toEqual({ status: 'terminated' });
    });
  });

  describe('executeTask', () => {
    it('rejects when the agent is not registered', async () => {
      const orchestrator = getAgentOrchestrator();

      await expect(
        orchestrator.executeTask('missing-agent', makeTask('work-1'))
      ).rejects.toThrow(/Agent not found: missing-agent/);
    });
  });
});
