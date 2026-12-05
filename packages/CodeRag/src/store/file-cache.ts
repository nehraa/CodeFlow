import type { Stats } from "node:fs";
import fs from "node:fs/promises";

/**
 * Timestamp-resolution safety margin.
 *
 * The kernel stamps inodes from the *coarse* system clock and truncates it to
 * the filesystem's timestamp granularity, so several writes that land inside
 * the same granularity window share one mtime value. Measured on this host:
 * ~4ms on ext4 (deltas of 0.0ms and 4.000014ms alternate across rapid
 * writes); ext3/HFS+ use 1s and FAT/exFAT use 2s.
 *
 * Consequence: a cache that trusts mtime alone can hand back content that
 * was already overwritten — the cached entry looks fresh even though the
 * file changed.
 *
 * The fingerprint (mtime + size + inode) is therefore only conclusive once
 * the mtime observed at read time is already older than one granularity
 * window: the mtime recorded at read time is the start of the window the
 * content was written in, so any write that happens after such a read
 * necessarily lands on a strictly greater timestamp and is detected. While
 * the file is still inside the window the fingerprint proves nothing, and
 * the file is read again.
 *
 * The margin must exceed the coarsest plausible filesystem granularity (2s
 * for FAT/exFAT) plus the coarse-clock lag, hence 4s. Files modified within
 * that window are simply re-read until they age out of it.
 */
const MTIME_RESOLUTION_MARGIN_MS = 4000;

type CacheEntry = {
  content: string;
  mtimeMs: number;
  size: number;
  ino: number;
  /**
   * Wall-clock time at which the read that produced `content` started.
   * The fingerprint is conclusive only when the mtime observed for that read
   * was already outside the filesystem's timestamp resolution window.
   */
  readAt: number;
};

export class FileCache {
  private readonly cache = new Map<string, CacheEntry>();

  async read(filePath: string): Promise<string> {
    // The read is timestamped *before* stat() so the anchor used by the
    // conclusiveness check is never later than the moment the content was
    // actually obtained.
    const readAt = Date.now();
    // stat() is taken before the read on purpose: the recorded mtime must
    // never describe a write that is newer than the content we hold, or a
    // later rewrite could hide behind an unchanged fingerprint.
    const stats = await fs.stat(filePath);
    const cached = this.cache.get(filePath);

    if (cached && this.matchesFingerprint(cached, stats) && this.isConclusive(cached)) {
      return cached.content;
    }

    const content = await fs.readFile(filePath, "utf8");
    this.cache.set(filePath, {
      content,
      mtimeMs: stats.mtimeMs,
      size: stats.size,
      ino: stats.ino,
      readAt
    });
    return content;
  }

  invalidate(filePath: string): void {
    this.cache.delete(filePath);
  }

  clear(): void {
    this.cache.clear();
  }

  /**
   * Cheap fingerprint check. mtime alone is not enough (see
   * MTIME_RESOLUTION_MARGIN_MS), but a change in size or inode always
   * invalidates the entry.
   */
  private matchesFingerprint(cached: CacheEntry, stats: Stats): boolean {
    return cached.mtimeMs === stats.mtimeMs && cached.size === stats.size && cached.ino === stats.ino;
  }

  /**
   * True when the fingerprint provably identifies the cached content.
   *
   * The mtime recorded at read time was already older than one resolution
   * window, so every write that happens afterwards bumps it and is detected
   * by the fingerprint. While the file is still inside the window a rewrite
   * is invisible to the fingerprint, so the file has to be read again.
   */
  private isConclusive(cached: CacheEntry): boolean {
    return cached.mtimeMs <= cached.readAt - MTIME_RESOLUTION_MARGIN_MS;
  }
}
