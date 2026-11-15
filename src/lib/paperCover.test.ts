import { describe, expect, it } from "vitest";
import { buildCoverGraph, COVER_HEIGHT, COVER_WIDTH, hashString } from "./paperCover";

describe("hashString", () => {
  it("is stable and distinguishes inputs", () => {
    expect(hashString("paper")).toBe(hashString("paper"));
    expect(hashString("paper")).not.toBe(hashString("Paper"));
    expect(hashString("")).toBeTypeOf("number");
  });
});

describe("buildCoverGraph", () => {
  it("is deterministic for the same seed", () => {
    expect(buildCoverGraph("abc")).toEqual(buildCoverGraph("abc"));
  });

  it("differs across seeds", () => {
    expect(buildCoverGraph("abc").nodes).not.toEqual(buildCoverGraph("xyz").nodes);
  });

  it("keeps nodes inside the canvas and edges unique and valid", () => {
    const { nodes, edges, hub } = buildCoverGraph("IoT health monitor", 12);
    expect(nodes).toHaveLength(12);
    nodes.forEach((n) => {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x).toBeLessThanOrEqual(COVER_WIDTH);
      expect(n.y).toBeGreaterThanOrEqual(0);
      expect(n.y).toBeLessThanOrEqual(COVER_HEIGHT);
    });
    const keys = edges.map(([a, b]) => `${a}-${b}`);
    expect(new Set(keys).size).toBe(keys.length);
    edges.forEach(([a, b]) => expect(a).toBeLessThan(b));
    expect(hub).toBeGreaterThanOrEqual(0);
    expect(hub).toBeLessThan(nodes.length);
  });

  it("enforces a minimum of two nodes", () => {
    expect(buildCoverGraph("x", 0).nodes).toHaveLength(2);
  });
});
