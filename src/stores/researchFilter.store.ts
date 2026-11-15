import { create } from "zustand";
import type { PublicationFilters, StatusFilter } from "@/lib/research";

interface ResearchFilterState extends PublicationFilters {
  expanded: string[];
  toggleExpanded: (id: string) => void;
  setSearch: (search: string) => void;
  setStatus: (status: StatusFilter) => void;
  toggleTopic: (topic: string) => void;
  reset: () => void;
}

const initialState: PublicationFilters = { search: "", status: "all", topic: null };

export const useResearchFilterStore = create<ResearchFilterState>((set) => ({
  ...initialState,
  expanded: [],
  toggleExpanded: (id) =>
    set((state) => ({
      expanded: state.expanded.includes(id) ? state.expanded.filter((x) => x !== id) : [...state.expanded, id],
    })),
  setSearch: (search) => set({ search }),
  setStatus: (status) => set({ status }),
  toggleTopic: (topic) => set((state) => ({ topic: state.topic === topic ? null : topic })),
  reset: () => set({ ...initialState }),
}));
