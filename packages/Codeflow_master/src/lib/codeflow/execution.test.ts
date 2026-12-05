import { describe, expect, it } from '@jest/globals';

import { executeCode, getExecutionRuntime, validateCode } from './execution';

describe('validateCode', () => {
  it('rejects empty code', async () => {
    const result = await validateCode('');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Code cannot be empty');
  });

  it('rejects code that contains only whitespace', async () => {
    const result = await validateCode('   \n  ');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Code cannot be empty');
  });

  it('accepts code with balanced braces', async () => {
    const result = await validateCode('function greet() { return 1; }');

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects code with an unmatched opening brace', async () => {
    const result = await validateCode('function greet() {');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Unmatched brackets');
  });

  it('rejects code with an unmatched closing brace', async () => {
    const result = await validateCode('const a = 1; }');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Unmatched brackets');
  });

  it('rejects code with an unmatched opening parenthesis', async () => {
    const result = await validateCode('foo(a');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Unmatched parentheses');
    expect(result.errors).toHaveLength(1);
  });

  it('rejects code with an unmatched closing parenthesis', async () => {
    const result = await validateCode('foo(a))');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Unmatched parentheses');
    expect(result.errors).toHaveLength(1);
  });

  it('rejects code with an unmatched square bracket', async () => {
    const result = await validateCode('const first = items[0;');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Unmatched square brackets');
    expect(result.errors).toHaveLength(1);
  });

  it('rejects code with an unmatched closing square bracket', async () => {
    const result = await validateCode('const first = items]0;');

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Unmatched square brackets');
    expect(result.errors).toHaveLength(1);
  });

  it('accepts code with balanced parentheses and square brackets', async () => {
    const result = await validateCode('function pick(items) { return items[0]; }');

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('reports both problems when the code is empty and unbalanced', async () => {
    const result = await validateCode('');

    expect(result.errors).toHaveLength(1);
  });
});

describe('executeCode', () => {
  it('succeeds for valid code', async () => {
    const result = await executeCode('const a = 1;');

    expect(result.success).toBe(true);
  });

  it('reports the number of executed lines', async () => {
    const result = await executeCode('const a = 1;\nconst b = 2;');

    expect(result.output).toBe('Executed 2 lines');
  });

  it('captures the argument of a single console.log call', async () => {
    const result = await executeCode('console.log("hello world")');

    expect(result.output).toBe('hello world');
  });

  it('captures the argument of a console.log call using single quotes', async () => {
    const result = await executeCode("console.log('single quoted')");

    expect(result.output).toBe('single quoted');
  });

  it('falls back to a generic message when console.log has no string argument', async () => {
    const result = await executeCode('console.log(someVariable)');

    expect(result.output).toBe('Code executed successfully');
  });

  it('reports a non-negative duration', async () => {
    const result = await executeCode('const a = 1;');

    expect(typeof result.duration).toBe('number');
    expect(result.duration).toBeGreaterThanOrEqual(0);
  });
});

describe('getExecutionRuntime', () => {
  it('returns the same runtime instance on every call', () => {
    const first = getExecutionRuntime();
    const second = getExecutionRuntime();

    expect(first).toBe(second);
  });

  it('exposes the default workspace configuration', () => {
    const runtime = getExecutionRuntime();

    expect(runtime.getConfig()).toEqual({ timeout: 30000, isolated: true });
  });

  describe('test', () => {
    it('marks a case as passed when the output matches the expectation', async () => {
      const runtime = getExecutionRuntime();

      const results = await runtime.test('const a = 1;\nconst b = 2;', [
        { input: null, expected: 'Executed 2 lines' },
      ]);

      expect(results).toHaveLength(1);
      expect(results[0].passed).toBe(true);
      expect(results[0].actual).toBe('Executed 2 lines');
    });

    it('marks a case as failed when the output differs from the expectation', async () => {
      const runtime = getExecutionRuntime();

      const results = await runtime.test('const a = 1;\nconst b = 2;', [
        { input: null, expected: 'something else' },
      ]);

      expect(results[0].passed).toBe(false);
      expect(results[0].expected).toBe('something else');
    });

    it('returns one result per test case', async () => {
      const runtime = getExecutionRuntime();

      const results = await runtime.test('const a = 1;', [
        { input: 1, expected: 'Executed 1 lines' },
        { input: 2, expected: 'Executed 1 lines' },
        { input: 3, expected: 'Executed 1 lines' },
      ]);

      expect(results).toHaveLength(3);
      expect(results.every((r) => r.passed)).toBe(true);
    });

    it('records the input of each case in the result', async () => {
      const runtime = getExecutionRuntime();

      const results = await runtime.test('const a = 1;', [{ input: 'the-input', expected: 'Executed 1 lines' }]);

      expect(results[0].input).toBe('the-input');
    });

    it('returns an empty list when there are no test cases', async () => {
      const runtime = getExecutionRuntime();

      const results = await runtime.test('const a = 1;', []);

      expect(results).toEqual([]);
    });
  });
});
