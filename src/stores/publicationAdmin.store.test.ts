import { beforeEach, describe, expect, it } from "vitest";
import type { Publication } from "@/lib/research";
import { usePublicationAdminStore } from "./publicationAdmin.store";

const pub: Publication = { _id: "p1", title: "IoT", authors: ["A", "B"], status: "published", date: "2026-06-01", tags: [] };
const state = () => usePublicationAdminStore.getState();

describe("publicationAdmin.store", () => {
  beforeEach(() => {
    state().resetFilters();
    state().closeForm();
    state().clearCreateDraft();
  });

  it("sets and resets filters", () => {
    state().setSearch("iot");
    state().setStatus("ongoing");
    expect(state()).toMatchObject({ search: "iot", status: "ongoing" });
    state().resetFilters();
    expect(state()).toMatchObject({ search: "", status: "all" });
  });

  it("keeps an unfinished new paper after closing or editing another one", () => {
    state().openCreate();
    state().updateDraft({ title: "Draft" });
    state().closeForm();
    state().openEdit(pub);
    state().updateDraft({ title: "Changed" });
    expect(state().editDraft.title).toBe("Changed");
    state().openCreate();
    expect(state().createDraft.title).toBe("Draft");
    expect(state().createDraft.date).toBeInstanceOf(Date);
  });

  it("loads a paper with missing optional fields and discards old edits", () => {
    state().openEdit(pub, "abstract");
    expect(state()).toMatchObject({ isFormOpen: true, editingId: "p1", focusField: "abstract" });
    expect(state().editDraft).toMatchObject({ authors: "A, B", abstract: "", venue: "", tags: "" });
    state().updateDraft({ title: "Changed" });
    state().openEdit(pub);
    expect(state().editDraft.title).toBe("IoT");
    expect(state().focusField).toBeNull();
  });
});
