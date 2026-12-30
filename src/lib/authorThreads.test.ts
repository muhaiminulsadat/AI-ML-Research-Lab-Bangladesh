import { describe, expect, it } from "vitest";
import { buildThreadPath, getThreadPeople, limitPeople } from "./authorThreads";

describe("getThreadPeople", () => {
  it("merges shared authors and keeps first-seen order", () => {
    expect(
      getThreadPeople([
        { _id: "1", authors: ["Apurbo", "Susmoy "] },
        { _id: "2", authors: ["Swarup", "Apurbo"] },
      ]),
    ).toEqual([
      { name: "Apurbo", paperIds: ["1", "2"] },
      { name: "Susmoy", paperIds: ["1"] },
      { name: "Swarup", paperIds: ["2"] },
    ]);
  });
  it("ignores blank names and repeats within one paper", () => {
    expect(getThreadPeople([{ _id: "1", authors: [" ", "A", "A"] }])).toEqual([{ name: "A", paperIds: ["1"] }]);
    expect(getThreadPeople([])).toEqual([]);
  });
});

describe("limitPeople", () => {
  const people = [
    { name: "A", paperIds: ["1"] },
    { name: "B", paperIds: ["1"] },
    { name: "C", paperIds: ["1", "2"] },
  ];
  it("keeps everyone within the limit", () => {
    expect(limitPeople(people, 3)).toEqual({ visible: people, hiddenCount: 0 });
  });
  it("prefers shared authors without changing the order", () => {
    const { visible, hiddenCount } = limitPeople(people, 2);
    expect(visible.map((p) => p.name)).toEqual(["A", "C"]);
    expect(hiddenCount).toBe(1);
  });
});

describe("buildThreadPath", () => {
  it("leaves and arrives horizontally", () => {
    expect(buildThreadPath({ x: 0, y: 10 }, { x: 100, y: 50 })).toBe("M0 10C55 10 45 50 100 50");
  });
});
