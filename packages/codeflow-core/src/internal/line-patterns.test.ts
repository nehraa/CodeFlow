import { describe, expect, it } from "vitest";

import {
  matchBulletBody,
  matchHeadingBody,
  matchPagePath,
  matchRoutePath
} from "./line-patterns.js";

// The patterns these helpers replace. They are kept here as the oracle: every
// assertion below checks that the helper produces exactly what the original
// regular expression produced.
const ORIGINAL_HEADING_PATTERN = /^#{1,6}\s+(.+)$/;
const ORIGINAL_BULLET_PATTERN = /^[-*+]\s+(.*)$/;
const ORIGINAL_ROUTE_PATTERN = /app\/api\/(.+)\/route\.(ts|tsx|js|jsx)$/;
const ORIGINAL_PAGE_PATTERN = /app\/(.+)\/page\.(ts|tsx|js|jsx)$/;

const originalGroup = (pattern: RegExp, input: string): string | null => {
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

describe("matchRoutePath", () => {
  it("matches the original route pattern", () => {
    const inputs = [
      "app/api/users/route.ts",
      "app/api/users/[id]/route.tsx",
      "app/api/route.ts",
      "app/api/a/b/c/route.js",
      "app/api/x/route.tsx",
      "app/api/x/page.ts",
      "nope",
      "app/api//route.ts"
    ];

    for (const input of inputs) {
      expect(matchRoutePath(input)).toBe(originalGroup(ORIGINAL_ROUTE_PATTERN, input));
    }
  });

  it("returns the route path without the markers", () => {
    expect(matchRoutePath("app/api/users/route.ts")).toBe("users");
    expect(matchRoutePath("app/api/users/[id]/route.tsx")).toBe("users/[id]");
  });

  it("rejects paths that are not routes", () => {
    expect(matchRoutePath("app/page.tsx")).toBeNull();
    expect(matchRoutePath("app/api/users/page.ts")).toBeNull();
    expect(matchRoutePath("app/api//route.ts")).toBeNull();
  });

  it("is linear in the length of the path", () => {
    // The original pattern let `.+` match across the `/route.` separator, so
    // a long path with no route suffix was quadratic.
    const adversarial = `app/api/${"app/api/a".repeat(20_000)}`;

    const started = Date.now();
    expect(matchRoutePath(adversarial)).toBeNull();
    expect(Date.now() - started).toBeLessThan(2_000);
  });
});

describe("matchPagePath", () => {
  it("matches the original page pattern", () => {
    const inputs = [
      "app/page.tsx",
      "app/users/page.ts",
      "app/api/x/page.js",
      "app/api/x/route.ts",
      "nope"
    ];

    for (const input of inputs) {
      expect(matchPagePath(input)).toBe(originalGroup(ORIGINAL_PAGE_PATTERN, input));
    }
  });

  it("returns the page path without the markers", () => {
    expect(matchPagePath("app/users/page.ts")).toBe("users");
  });

  it("rejects paths that are not pages", () => {
    expect(matchPagePath("app/api/x/route.ts")).toBeNull();
  });

  it("is linear in the length of the path", () => {
    const adversarial = `app/${"app/a".repeat(40_000)}`;

    const started = Date.now();
    expect(matchPagePath(adversarial)).toBeNull();
    expect(Date.now() - started).toBeLessThan(2_000);
  });
});
