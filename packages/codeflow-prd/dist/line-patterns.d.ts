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
/**
 * Returns the body of a markdown heading line, or null when the line is not
 * a heading.
 *
 * Equivalent to `/^#{1,6}\s+(.+)$/` capturing group 1.
 */
export declare const matchHeadingBody: (line: string) => string | null;
/**
 * Returns the body of a bullet line, or null when the line is not a bullet.
 *
 * Equivalent to `/^[-*+]\s+(.*)$/` capturing group 1. The body may be empty,
 * matching the original's `*` rather than `+`.
 */
export declare const matchBulletBody: (line: string) => string | null;
//# sourceMappingURL=line-patterns.d.ts.map