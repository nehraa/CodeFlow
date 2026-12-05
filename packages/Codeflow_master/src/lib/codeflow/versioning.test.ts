import { describe, expect, it, jest } from '@jest/globals';

import { getVersioning, useGitOperations } from './versioning';

describe('getVersioning', () => {
  it('returns the same manager instance on every call', () => {
    const first = getVersioning();
    const second = getVersioning();

    expect(first).toBe(second);
  });

  describe('createVersion', () => {
    it('returns a version carrying the supplied label', () => {
      const manager = getVersioning();

      const version = manager.createVersion('release-1');

      expect(version.label).toBe('release-1');
    });

    it('records the author when one is supplied', () => {
      const manager = getVersioning();

      const version = manager.createVersion('release-1', 'alice');

      expect(version.author).toBe('alice');
    });

    it('leaves the author undefined when none is supplied', () => {
      const manager = getVersioning();

      const version = manager.createVersion('release-1');

      expect(version.author).toBeUndefined();
    });

    it('reports the number of versions that existed before it', () => {
      const manager = getVersioning();
      manager.createVersion('first-version');

      const version = manager.createVersion('second-version');

      expect(version.changes).toBeGreaterThanOrEqual(1);
    });

    it('adds the version to the version list', () => {
      const manager = getVersioning();
      const before = manager.getVersions().length;

      manager.createVersion('another-version');

      expect(manager.getVersions()).toHaveLength(before + 1);
    });
  });

  describe('getCurrentVersion', () => {
    it('returns the version that was created last', () => {
      const manager = getVersioning();
      manager.createVersion('older-version');
      const latest = manager.createVersion('newer-version');

      expect(manager.getCurrentVersion()?.id).toBe(latest.id);
    });
  });

  describe('checkout', () => {
    it('switches the current version to an existing version', () => {
      const manager = getVersioning();
      const first = manager.createVersion('checkout-first');
      manager.createVersion('checkout-second');

      manager.checkout(first.id);

      expect(manager.getCurrentVersion()?.id).toBe(first.id);
    });

    it('leaves the current version unchanged for an unknown id', () => {
      const manager = getVersioning();
      const version = manager.createVersion('checkout-current');

      manager.checkout('does-not-exist');

      expect(manager.getCurrentVersion()?.id).toBe(version.id);
    });
  });

  describe('getHistory', () => {
    it('includes versions created within the requested window', () => {
      const manager = getVersioning();
      manager.createVersion('history-version');

      expect(manager.getHistory(7).length).toBeGreaterThanOrEqual(1);
    });

    it('excludes versions that are older than the requested window', () => {
      // getHistory compares the version timestamp against a cutoff computed
      // from Date.now(), so the clock has to move forward for the version to
      // fall outside a seven day window.
      jest.useFakeTimers();
      try {
        const manager = getVersioning();
        manager.createVersion('history-old-version');

        jest.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);

        expect(manager.getHistory(7)).toHaveLength(0);
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('merge', () => {
    it('creates a new version describing the merge', async () => {
      const manager = getVersioning();

      const merged = await manager.merge('v-source', 'v-target');

      expect(merged.label).toBe('Merge v-source → v-target');
      expect(merged.author).toBe('system');
    });

    it('adds the merged version to the version list', async () => {
      const manager = getVersioning();
      const before = manager.getVersions().length;

      await manager.merge('v-source', 'v-target');

      expect(manager.getVersions()).toHaveLength(before + 1);
    });
  });

  describe('diff', () => {
    it('returns a diff result for the two versions', async () => {
      const manager = getVersioning();

      const diffs = await manager.diff('v1', 'v2');

      expect(Array.isArray(diffs)).toBe(true);
      expect(diffs.length).toBeGreaterThan(0);
    });
  });
});

describe('useGitOperations', () => {
  it('creates a branch with the supplied name', () => {
    const git = useGitOperations();

    const branch = git.branch('feature-x');

    expect(branch.name).toBe('feature-x');
    expect(branch.head).toBe('');
  });

  it('creates a commit that carries the message and files', () => {
    const git = useGitOperations();

    const commit = git.createCommit('fix the thing', ['src/a.ts']);

    expect(commit.message).toBe('fix the thing');
    expect(commit.files).toEqual(['src/a.ts']);
  });

  it('returns an empty branch list', () => {
    const git = useGitOperations();

    expect(git.getBranches()).toEqual([]);
  });

  it('returns an empty commit list', () => {
    const git = useGitOperations();

    expect(git.getCommits()).toEqual([]);
  });

  it('does not throw when checking out a branch', () => {
    const git = useGitOperations();

    expect(() => git.checkoutBranch('feature-x')).not.toThrow();
  });
});
