import { create } from "zustand";
import type { ThreadPerson } from "@/lib/authorThreads";

export interface ThreadTarget {
  kind: "paper" | "person";
  id: string;
}

interface ResearchThreadsState {
  hovered: ThreadTarget | null;
  pinned: ThreadTarget | null;
  setHovered: (target: ThreadTarget | null) => void;
  togglePinned: (target: ThreadTarget) => void;
  reset: () => void;
}

const isSame = (a: ThreadTarget | null, b: ThreadTarget) => a?.kind === b.kind && a.id === b.id;

export const useResearchThreadsStore = create<ResearchThreadsState>((set) => ({
  hovered: null,
  pinned: null,
  setHovered: (hovered) => set({ hovered }),
  togglePinned: (target) => set((state) => ({ pinned: isSame(state.pinned, target) ? null : target })),
  reset: () => set({ hovered: null, pinned: null }),
}));

export const selectActiveThread = (state: ResearchThreadsState) => state.hovered ?? state.pinned;

export function isThreadLit(active: ThreadTarget | null, paperId: string, name: string) {
  return active !== null && (active.kind === "paper" ? active.id === paperId : active.id === name);
}

export function isPersonLit(active: ThreadTarget | null, person: ThreadPerson) {
  return active !== null && (active.kind === "person" ? active.id === person.name : person.paperIds.includes(active.id));
}

export function isPaperLit(active: ThreadTarget | null, paperId: string, people: ThreadPerson[]) {
  if (active === null) return false;
  if (active.kind === "paper") return active.id === paperId;
  return people.some((person) => person.name === active.id && person.paperIds.includes(paperId));
}
