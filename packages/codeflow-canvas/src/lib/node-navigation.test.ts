import { describe, expect, it } from "vitest";

import type { BlueprintNode } from "@abhinav2203/codeflow-core/schema";

import {
  formatNavigationTarget,
  getNavigationTarget,
  getNodesWithNavigation,
  hasNavigationMetadata,
  isValidNavigationTarget
} from "./node-navigation.js";
import type { NavigationTarget } from "./node-navigation.js";
import type { SourceLocation } from "./types.js";
import { makeNode } from "./test-fixtures.js";

/**
 * `sourceLocation` is not part of the published BlueprintNode schema — it is an
 * evolution-only extension that node-navigation.ts reads through a cast.
 */
type NodeWithLocation = BlueprintNode & { sourceLocation?: SourceLocation | null };

const withLocation = (location: SourceLocation | null | undefined): NodeWithLocation =>
  ({
    ...makeNode({ id: "node-1", name: "hello" }),
    sourceLocation: location
  }) as NodeWithLocation;

const fullLocation: SourceLocation = {
  filePath: "src/hello.ts",
  startLine: 12,
  endLine: 18,
  startColumn: 2,
  endColumn: 30,
  symbolName: "hello"
};

describe("getNavigationTarget", () => {
  it("returns null when the node has no source location", () => {
    expect(getNavigationTarget(makeNode())).toBeNull();
  });

  it("returns null when the source location is null", () => {
    expect(getNavigationTarget(withLocation(null) as BlueprintNode)).toBeNull();
  });

  it("maps every source location field onto the navigation target", () => {
    const target = getNavigationTarget(withLocation(fullLocation) as BlueprintNode);

    expect(target).toEqual({
      filePath: "src/hello.ts",
      lineNumber: 12,
      endLineNumber: 18,
      columnStart: 2,
      columnEnd: 30,
      symbolName: "hello"
    });
  });

  it("leaves optional columns and the symbol name undefined when they are absent", () => {
    const target = getNavigationTarget(
      withLocation({ filePath: "src/hello.ts", startLine: 4, endLine: 9 }) as BlueprintNode
    );

    expect(target).not.toBeNull();
    expect(target?.filePath).toBe("src/hello.ts");
    expect(target?.lineNumber).toBe(4);
    expect(target?.endLineNumber).toBe(9);
    expect(target?.columnStart).toBeUndefined();
    expect(target?.columnEnd).toBeUndefined();
    expect(target?.symbolName).toBeUndefined();
  });
});

describe("hasNavigationMetadata", () => {
  it("is false for a node without a source location", () => {
    expect(hasNavigationMetadata(makeNode())).toBe(false);
  });

  it("is true for a node with a source location", () => {
    expect(hasNavigationMetadata(withLocation(fullLocation) as BlueprintNode)).toBe(true);
  });

  it("treats an explicit null source location as present metadata", () => {
    // The check is `!== undefined`, so null counts as "has metadata" even though
    // getNavigationTarget() still returns null for it.
    expect(hasNavigationMetadata(withLocation(null) as BlueprintNode)).toBe(true);
  });
});

describe("getNodesWithNavigation", () => {
  it("returns an empty array for an empty node list", () => {
    expect(getNodesWithNavigation([])).toEqual([]);
  });

  it("keeps only the nodes that carry navigation metadata, in input order", () => {
    const plain = makeNode({ id: "plain" });
    const located = withLocation(fullLocation);
    const alsoLocated = withLocation({ filePath: "src/a.ts", startLine: 1, endLine: 2 });

    const result = getNodesWithNavigation([plain, located as BlueprintNode, alsoLocated as BlueprintNode]);

    expect(result.map((node) => node.id)).toEqual(["node-1", "node-1"]);
    expect(result).toHaveLength(2);
  });

  it("returns the original node references rather than copies", () => {
    const node = withLocation(fullLocation) as BlueprintNode;

    expect(getNodesWithNavigation([node])[0]).toBe(node);
  });
});

describe("formatNavigationTarget", () => {
  it("formats file path and line number", () => {
    expect(formatNavigationTarget({ filePath: "src/hello.ts", lineNumber: 12 })).toBe("src/hello.ts:12");
  });

  it("appends the symbol name when present", () => {
    expect(formatNavigationTarget({ filePath: "src/hello.ts", lineNumber: 12, symbolName: "hello" })).toBe(
      "src/hello.ts:12 (hello)"
    );
  });

  it("omits the symbol suffix for an empty symbol name", () => {
    expect(formatNavigationTarget({ filePath: "src/hello.ts", lineNumber: 12, symbolName: "" })).toBe(
      "src/hello.ts:12"
    );
  });

  it("ignores the end line and column information", () => {
    expect(
      formatNavigationTarget({
        filePath: "src/hello.ts",
        lineNumber: 12,
        endLineNumber: 40,
        columnStart: 4,
        columnEnd: 9
      })
    ).toBe("src/hello.ts:12");
  });
});

describe("isValidNavigationTarget", () => {
  it("rejects a null target", () => {
    expect(isValidNavigationTarget(null)).toBe(false);
  });

  it("rejects an undefined target", () => {
    expect(isValidNavigationTarget(undefined as unknown as NavigationTarget)).toBe(false);
  });

  it("rejects a target without a file path", () => {
    expect(isValidNavigationTarget({ filePath: "", lineNumber: 3 })).toBe(false);
  });

  it("rejects a target whose line number is zero", () => {
    expect(isValidNavigationTarget({ filePath: "src/hello.ts", lineNumber: 0 })).toBe(false);
  });

  it("rejects a target with a negative line number", () => {
    expect(isValidNavigationTarget({ filePath: "src/hello.ts", lineNumber: -1 })).toBe(false);
  });

  it("accepts a target with a file path and a line number of one or more", () => {
    expect(isValidNavigationTarget({ filePath: "src/hello.ts", lineNumber: 1 })).toBe(true);
    expect(isValidNavigationTarget({ filePath: "src/hello.ts", lineNumber: 250 })).toBe(true);
  });

  it("does not require the optional end line or symbol name", () => {
    expect(isValidNavigationTarget({ filePath: "src/hello.ts", lineNumber: 7 })).toBe(true);
  });
});
