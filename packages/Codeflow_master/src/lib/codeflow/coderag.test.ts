import { describe, expect, it } from '@jest/globals';

import { getCodeRAG } from './coderag';

describe('getCodeRAG', () => {
  it('returns the same instance on every call', () => {
    const first = getCodeRAG();
    const second = getCodeRAG();

    expect(first).toBe(second);
  });

  describe('searchByFilename', () => {
    it('returns a result for the requested file', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('src/example.ts');

      expect(results).toHaveLength(1);
      expect(results[0].file).toBe('src/example.ts');
    });

    it('detects typescript for a .ts extension', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('src/example.ts');

      expect(results[0].language).toBe('typescript');
    });

    it('detects typescript for a .tsx extension', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('src/example.tsx');

      expect(results[0].language).toBe('typescript');
    });

    it('detects javascript for a .js extension', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('src/example.js');

      expect(results[0].language).toBe('javascript');
    });

    it('detects python for a .py extension', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('src/example.py');

      expect(results[0].language).toBe('python');
    });

    it('detects go for a .go extension', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('src/example.go');

      expect(results[0].language).toBe('go');
    });

    it('falls back to unknown for an unrecognised extension', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('src/example.zzz');

      expect(results[0].language).toBe('unknown');
    });

    it('falls back to unknown for a file without an extension', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('Makefile');

      expect(results[0].language).toBe('unknown');
    });

    it('reports a full confidence score', async () => {
      const rag = getCodeRAG();

      const results = await rag.searchByFilename('src/example.ts');

      expect(results[0].score).toBe(1);
    });
  });

  describe('query', () => {
    it('returns a result for the query', async () => {
      const rag = getCodeRAG();

      const results = await rag.query({ query: 'unique query text' });

      expect(results.length).toBeGreaterThan(0);
    });

    it('splits the query into matched tokens', async () => {
      const rag = getCodeRAG();

      const results = await rag.query({ query: 'alpha beta' });

      expect(results[0].matchedTokens).toEqual(['alpha', 'beta']);
    });

    it('caches the result and returns the same array for an identical query', async () => {
      const rag = getCodeRAG();
      const request = { query: 'cache me', maxResults: 5 };

      const first = await rag.query(request);
      const second = await rag.query(request);

      expect(second).toBe(first);
    });

    it('treats a different maxResults as a different cache entry', async () => {
      const rag = getCodeRAG();

      const first = await rag.query({ query: 'same words', maxResults: 1 });
      const second = await rag.query({ query: 'same words', maxResults: 2 });

      expect(second).not.toBe(first);
    });
  });

  describe('clearCache', () => {
    it('makes the next query return a fresh result', async () => {
      const rag = getCodeRAG();
      const request = { query: 'clear cache me', maxResults: 7 };

      const first = await rag.query(request);
      rag.clearCache();
      const second = await rag.query(request);

      expect(second).not.toBe(first);
    });
  });

  describe('getIndexes', () => {
    it('returns a list of indexes', () => {
      const rag = getCodeRAG();

      expect(Array.isArray(rag.getIndexes())).toBe(true);
    });
  });
});
