// Public entry point for the agent capability.
// Re-exports the agent orchestration surface: task types, spawning,
// scheduling, aggregation, execution context, blueprint conversion and
// the per-role prompt builders.
export * from './types.js';
export * from './agent-spawner.js';
export * from './task-queue.js';
export * from './result-aggregator.js';
export * from './execution-context.js';
export * from './blueprint.js';
export * from './prompts/coder-prompt.js';
export * from './prompts/planner-prompt.js';
export * from './prompts/reviewer-prompt.js';
export * from './prompts/tester-prompt.js';
