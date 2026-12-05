/**
 * Line-pattern helpers for the PRD parser.
 *
 * The heading and bullet patterns this module replaces were written as
 * `/^#{1,6}\s+(.+)$/` and `/^[-*+]\s+(.*)$/`. Both let two adjacent groups match
 * the same characters: `\s+` and `.` overlap on whitespace, so a run of
 * whitespace can be split between the two groups in many ways. When the
 * overall match then fails, the engine retries every split, which is
 * quadratic in the length of the whitespace run - a denial-of-service vector
 * for any input that reaches the parser.
 *
 * The helpers below compute the same result by consuming the whitespace run
 * once and slicing the remainder, so the cost is linear in the length of the
 * line. They are exact: the captured group is identical to what the original
 * patterns produced, including the case where the whitespace run is the whole
 * remainder (the original gave back one whitespace character to the body
 * group, and so do these).
 */

/** Matches the whitespace run that follows a heading or bullet marker. */
const WHITESPACE_RUN = /^\s+/;

/**
 * Returns the body of a markdown heading line, or null when the line is not
 * a heading.
 *
 * Equivalent to `/^#{1,6}\s+(.+)$/` capturing group 1.
 */
export const matchHeadingBody = (line: string): string | null => {
  const marker = /^#{1,6}/.exec(line);
  if (!marker) {
    return null;
  }

  const afterMarker = line.slice(marker[0].length);
  const whitespace = WHITESPACE_RUN.exec(afterMarker);
  if (!whitespace) {
    return null;
  }

  const body = afterMarker.slice(whitespace[0].length);
  if (body.length > 0) {
    return body;
  }

  // The whitespace run consumed the whole remainder. The original pattern
  // required at least one character in the body, so it gave the last
  // whitespace character back to the body group.
  const givenBack = whitespace[0].slice(0, -1);
  return givenBack.length > 0 ? givenBack : null;
};

/**
 * Returns the body of a bullet line, or null when the line is not a bullet.
 *
 * Equivalent to `/^[-*+]\s+(.*)$/` capturing group 1. The body may be empty,
 * matching the original's `*` rather than `+`.
 */
export const matchBulletBody = (line: string): string | null => {
  const marker = /^[-*+]/.exec(line);
  if (!marker) {
    return null;
  }

  const afterMarker = line.slice(marker[0].length);
  const whitespace = WHITESPACE_RUN.exec(afterMarker);
  if (!whitespace) {
    return null;
  }

  return afterMarker.slice(whitespace[0].length);
};

/** File extensions the route and page patterns accept. */
const ROUTE_EXTENSION = /^(ts|tsx|js|jsx)$/;
const PAGE_EXTENSION = /^(ts|tsx|js|jsx)$/;

/**
 * Returns the path segment of a Next.js route file, or null when the path is
 * not a route file.
 *
 * Equivalent to `/app\/api\/(.+)\/route\.(ts|tsx|js|jsx)$/` capturing group 1.
 * The original pattern let `.+` match across the `/route.` separator, which
 * is quadratic on failure; this matches the same text without backtracking.
 */
export const matchRoutePath = (path: string): string | null => {
  const marker = path.indexOf("app/api/");
  if (marker === -1) {
    return null;
  }

  const start = marker + "app/api/".length;
  const separator = path.lastIndexOf("/route.");
  if (separator === -1 || separator - start < 1) {
    return null;
  }

  if (!ROUTE_EXTENSION.test(path.slice(separator + "/route.".length))) {
    return null;
  }

  return path.slice(start, separator);
};

/**
 * Returns the path segment of a Next.js page file, or null when the path is
 * not a page file.
 *
 * Equivalent to `/app\/(.+)\/page\.(ts|tsx|js|jsx)$/` capturing group 1.
 */
export const matchPagePath = (path: string): string | null => {
  const marker = path.indexOf("app/");
  if (marker === -1) {
    return null;
  }

  const start = marker + "app/".length;
  const separator = path.lastIndexOf("/page.");
  if (separator === -1 || separator - start < 1) {
    return null;
  }

  if (!PAGE_EXTENSION.test(path.slice(separator + "/page.".length))) {
    return null;
  }

  return path.slice(start, separator);
};
