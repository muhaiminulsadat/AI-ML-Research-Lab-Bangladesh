import { create } from "zustand";
import { formatCommaList } from "@/lib/commaList";
import type { Publication, PublicationDetail, PublicationStatus, StatusFilter } from "@/lib/research";

export interface PublicationDraft {
  title: string;
  status: PublicationStatus;
  authors: string;
  venue: string;
  date: Date | null;
  paperUrl: string;
  codeUrl: string;
  abstract: string;
  tags: string;
}

interface PublicationAdminState {
  search: string;
  status: StatusFilter;
  isFormOpen: boolean;
  editingId: string | null;
  focusField: PublicationDetail | null;
  createDraft: PublicationDraft;
  editDraft: PublicationDraft;
  setSearch: (search: string) => void;
  setStatus: (status: StatusFilter) => void;
  resetFilters: () => void;
  openCreate: () => void;
  openEdit: (pub: Publication, focusField?: PublicationDetail) => void;
  closeForm: () => void;
  updateDraft: (patch: Partial<PublicationDraft>) => void;
  clearCreateDraft: () => void;
}

const emptyDraft: PublicationDraft = {
  title: "",
  status: "ongoing",
  authors: "",
  venue: "",
  date: null,
  paperUrl: "",
  codeUrl: "",
  abstract: "",
  tags: "",
};

function toDraft(pub: Publication): PublicationDraft {
  return {
    title: pub.title,
    status: pub.status,
    authors: formatCommaList(pub.authors),
    venue: pub.venue ?? "",
    date: pub.date ? new Date(pub.date) : new Date(),
    paperUrl: pub.paperUrl ?? "",
    codeUrl: pub.codeUrl ?? "",
    abstract: pub.abstract ?? "",
    tags: formatCommaList(pub.tags),
  };
}

export const usePublicationAdminStore = create<PublicationAdminState>((set) => ({
  search: "",
  status: "all",
  isFormOpen: false,
  editingId: null,
  focusField: null,
  createDraft: emptyDraft,
  editDraft: emptyDraft,
  setSearch: (search) => set({ search }),
  setStatus: (status) => set({ status }),
  resetFilters: () => set({ search: "", status: "all" }),
  openCreate: () =>
    set((state) => ({
      isFormOpen: true,
      editingId: null,
      focusField: null,
      createDraft: { ...state.createDraft, date: state.createDraft.date ?? new Date() },
    })),
  openEdit: (pub, focusField) =>
    set({ isFormOpen: true, editingId: pub._id, focusField: focusField ?? null, editDraft: toDraft(pub) }),
  closeForm: () => set({ isFormOpen: false }),
  updateDraft: (patch) =>
    set((state) =>
      state.editingId
        ? { editDraft: { ...state.editDraft, ...patch } }
        : { createDraft: { ...state.createDraft, ...patch } },
    ),
  clearCreateDraft: () => set({ createDraft: emptyDraft }),
}));
