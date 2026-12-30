import { describe, expect, it } from "vitest";
import { formatCommaList, parseCommaList } from "./commaList";

describe("parseCommaList", () => {
  it("splits on commas and trims each item", () => {
    expect(parseCommaList("Apurbo Kumar,  Himel Sarker Turjo ,Nirob Devnath")).toEqual([
      "Apurbo Kumar",
      "Himel Sarker Turjo",
      "Nirob Devnath",
    ]);
  });

  it("returns a single item when there is no comma", () => {
    expect(parseCommaList("Md. Mostafizur Rahman")).toEqual(["Md. Mostafizur Rahman"]);
  });

  it("ignores empty segments and trailing commas", () => {
    expect(parseCommaList(", a,, b , ")).toEqual(["a", "b"]);
  });

  it("removes duplicates and collapses inner whitespace", () => {
    expect(parseCommaList("deep  learning, deep learning")).toEqual(["deep learning"]);
  });

  it("returns an empty list for blank input", () => {
    expect(parseCommaList("")).toEqual([]);
    expect(parseCommaList(" , ")).toEqual([]);
  });
});

describe("formatCommaList", () => {
  it("joins items so they parse back to the same list", () => {
    const items = ["Apurbo Kumar", "Susmoy Halder"];
    expect(parseCommaList(formatCommaList(items))).toEqual(items);
  });

  it("handles missing lists", () => {
    expect(formatCommaList(undefined)).toBe("");
    expect(formatCommaList(null)).toBe("");
  });
});
