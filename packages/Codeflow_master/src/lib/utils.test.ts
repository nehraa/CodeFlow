import { describe, expect, it } from '@jest/globals';

import { cn } from './utils';

describe('cn', () => {
  it('returns an empty string when called with no arguments', () => {
    expect(cn()).toBe('');
  });

  it('joins multiple class names with a single space', () => {
    expect(cn('alpha', 'beta')).toBe('alpha beta');
  });

  it('returns a single class name unchanged', () => {
    expect(cn('solo')).toBe('solo');
  });

  it('ignores false, null, undefined and empty string arguments', () => {
    expect(cn('alpha', false, null, undefined, '', 'beta')).toBe('alpha beta');
  });

  it('drops numeric zero but keeps other numbers', () => {
    expect(cn('alpha', 0, 'beta')).toBe('alpha beta');
    expect(cn('alpha', 2)).toBe('alpha 2');
  });

  it('flattens nested arrays of class names', () => {
    expect(cn(['alpha', ['beta', ['gamma']]])).toBe('alpha beta gamma');
  });

  it('keeps the keys of an object whose values are truthy', () => {
    expect(cn({ alpha: true, beta: false, gamma: 1 })).toBe('alpha gamma');
  });

  it('ignores object keys whose values are falsy', () => {
    expect(cn({ alpha: false, beta: 0, gamma: '' })).toBe('');
  });

  it('flattens arrays of objects', () => {
    expect(cn([{ alpha: true }, { beta: true }])).toBe('alpha beta');
  });

  it('does not de-duplicate repeated class names', () => {
    expect(cn('p-2', 'p-2')).toBe('p-2 p-2');
  });

  it('mixes strings, arrays and objects in a single call', () => {
    expect(cn('base', ['one', 'two'], { three: true, four: false })).toBe('base one two three');
  });

  it('preserves the order in which class names were supplied', () => {
    expect(cn('zebra', 'apple', 'mango')).toBe('zebra apple mango');
  });
});
