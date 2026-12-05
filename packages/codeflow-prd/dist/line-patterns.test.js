import { describe, expect, it } from "vitest";
import { matchBulletBody, matchHeadingBody } from "./line-patterns.js";
// The patterns these helpers replace. They are kept here as the oracle: every
// assertion below checks that the helper produces exactly what the original
// regular expression produced.
const ORIGINAL_HEADING_PATTERN = /^#{1,6}\s+(.+)$/;
const ORIGINAL_BULLET_PATTERN = /^[-*+]\s+(.*)$/;
const originalGroup = (pattern, input) => {
    const match = pattern.exec(input);
    return match ? match[1] : null;
};
describe("matchHeadingBody", () => {
    it("matches the original heading pattern", () => {
        const inputs = [
            "## Overview",
            "# Single",
            "###### Six hashes",
            "####### Seven hashes",
            "#NoSpace",
            "## Trailing spaces   ",
            "## ",
            "##",
            "# ",
            "#\tTabbed",
            "not a heading",
            ""
        ];
        for (const input of inputs) {
            expect(matchHeadingBody(input)).toBe(originalGroup(ORIGINAL_HEADING_PATTERN, input));
        }
    });
    it("returns the heading body without the marker", () => {
        expect(matchHeadingBody("## Overview")).toBe("Overview");
        expect(matchHeadingBody("#  Two spaces")).toBe("Two spaces");
        expect(matchHeadingBody("#\tTabbed")).toBe("Tabbed");
    });
    it("rejects lines that are not headings", () => {
        expect(matchHeadingBody("plain text")).toBeNull();
        expect(matchHeadingBody("####### Seven hashes")).toBeNull();
        expect(matchHeadingBody("#NoSpace")).toBeNull();
        expect(matchHeadingBody("")).toBeNull();
    });
    it("is linear in the length of the whitespace run", () => {
        // The original pattern was quadratic here: a long run of whitespace gave
        // the engine exponentially many ways to split it between the two groups.
        const adversarial = `##${" ".repeat(200_000)}`;
        const started = Date.now();
        expect(matchHeadingBody(adversarial)).toBe(" ".repeat(199_999));
        expect(Date.now() - started).toBeLessThan(2_000);
    });
});
describe("matchBulletBody", () => {
    it("matches the original bullet pattern", () => {
        const inputs = [
            "* bullet",
            "- item",
            "+ plus",
            "*nospace",
            "-  ",
            "-",
            "*",
            "plain text",
            ""
        ];
        for (const input of inputs) {
            expect(matchBulletBody(input)).toBe(originalGroup(ORIGINAL_BULLET_PATTERN, input));
        }
    });
    it("returns the bullet body without the marker", () => {
        expect(matchBulletBody("* bullet")).toBe("bullet");
        expect(matchBulletBody("-   item")).toBe("item");
    });
    it("rejects lines that are not bullets", () => {
        expect(matchBulletBody("plain text")).toBeNull();
        expect(matchBulletBody("*nospace")).toBeNull();
    });
    it("is linear in the length of the whitespace run", () => {
        const adversarial = `*${" ".repeat(200_000)}`;
        const started = Date.now();
        // The original pattern's body group is `(.*)`, so the greedy whitespace
        // run takes the whole remainder and the body is empty.
        expect(matchBulletBody(adversarial)).toBe(originalGroup(ORIGINAL_BULLET_PATTERN, adversarial));
        expect(Date.now() - started).toBeLessThan(2_000);
    });
});
//# sourceMappingURL=line-patterns.test.js.map