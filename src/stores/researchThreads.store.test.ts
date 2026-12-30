import { beforeEach, describe, expect, it } from "vitest";
import { isPaperLit, isPersonLit, isThreadLit, selectActiveThread, useResearchThreadsStore, type ThreadTarget } from "./researchThreads.store";

const state = () => useResearchThreadsStore.getState();
const paper: ThreadTarget = { kind: "paper", id: "1" };
const person: ThreadTarget = { kind: "person", id: "A" };
const people = [
  { name: "A", paperIds: ["1", "2"] },
  { name: "B", paperIds: ["2"] },
];

describe("researchThreads.store", () => {
  beforeEach(() => state().reset());

  it("prefers the hovered target and falls back to the pinned one", () => {
    expect(selectActiveThread(state())).toBeNull();
    state().togglePinned(paper);
    state().setHovered(person);
    expect(selectActiveThread(state())).toEqual(person);
    state().setHovered(null);
    expect(selectActiveThread(state())).toEqual(paper);
  });

  it("pins, switches and unpins", () => {
    state().togglePinned(paper);
    state().togglePinned(person);
    expect(state().pinned).toEqual(person);
    state().togglePinned({ ...person });
    expect(state().pinned).toBeNull();
  });

  it("lights only connected items", () => {
    expect(isThreadLit(paper, "1", "A")).toBe(true);
    expect(isThreadLit(paper, "2", "A")).toBe(false);
    expect(isThreadLit(person, "2", "A")).toBe(true);
    expect(isPersonLit(paper, people[1])).toBe(false);
    expect(isPersonLit(person, people[0])).toBe(true);
    expect(isPaperLit(person, "2", people)).toBe(true);
    expect(isPaperLit({ kind: "person", id: "B" }, "1", people)).toBe(false);
  });

  it("lights nothing without a target", () => {
    expect(isThreadLit(null, "1", "A")).toBe(false);
    expect(isPersonLit(null, people[0])).toBe(false);
    expect(isPaperLit(null, "1", people)).toBe(false);
  });
});
