// @vitest-environment jsdom
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPublication, deletePublication, updatePublication } from "@/actions/publication.action";
import { Toaster } from "@/components/ui/sonner";
import type { Publication } from "@/lib/research";
import { usePublicationAdminStore } from "@/stores/publicationAdmin.store";
import PublicationEditor from "./PublicationEditor";

vi.mock("@/actions/publication.action", () => ({
  createPublication: vi.fn(),
  updatePublication: vi.fn(),
  deletePublication: vi.fn(),
}));

const complete: Publication = {
  _id: "p1",
  title: "Offline IoT Health Monitor",
  authors: ["A One", "B Two"],
  status: "published",
  venue: "IoT Conference (ICCBI)",
  date: "2026-06-01",
  abstract: "Edge first.",
  paperUrl: "https://paper.pdf",
  codeUrl: "https://github.com/x",
  tags: ["iot"],
};
const partial: Publication = {
  _id: "p2",
  title: "Liquefaction Assessment",
  authors: ["Apurbo Kumar"],
  status: "ongoing",
  date: null,
  abstract: "Soil.",
  venue: "ICCE",
  tags: ["soil"],
};

const setup = (publications = [complete, partial]) => {
  render(
    <>
      <PublicationEditor initialPublications={publications} />
      <Toaster />
    </>,
  );
  return userEvent.setup();
};
const rowOf = (title: string) => screen.getByRole("button", { name: title }).closest("li") as HTMLElement;

beforeEach(() => {
  vi.clearAllMocks();
  const store = usePublicationAdminStore.getState();
  store.resetFilters();
  store.closeForm();
  store.clearCreateDraft();
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.hasPointerCapture = vi.fn(() => false);
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe("publication list", () => {
  it("shows full details and visible actions for each paper", () => {
    setup();
    const row = within(rowOf(complete.title));
    expect(row.getByText("A One, B Two")).toBeInTheDocument();
    expect(row.getByText("Published")).toBeInTheDocument();
    expect(row.getByText("ICCBI")).toBeInTheDocument();
    expect(row.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(row.getByRole("link", { name: "View paper" })).toHaveAttribute("href", "https://paper.pdf");
    expect(row.getByRole("link", { name: "View code" })).toHaveAttribute("href", "https://github.com/x");
  });

  it("filters by status and search, then clears", async () => {
    const user = setup();
    await user.click(screen.getByRole("radio", { name: /In progress/ }));
    expect(screen.queryByRole("button", { name: complete.title })).not.toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Search publications" }), "zzz");
    expect(screen.getByText("No matching papers")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByRole("button", { name: complete.title })).toBeInTheDocument();
  });

  it("offers a first paper action when the archive is empty", async () => {
    const user = setup([]);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add first paper" }));
    expect(screen.getByRole("dialog", { name: "Add Publication" })).toBeInTheDocument();
  });

  it("opens the edit form on the missing field", async () => {
    const user = setup();
    expect(within(rowOf(complete.title)).queryByRole("button", { name: "Add paper link" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add paper link" }));
    expect(screen.getByRole("dialog", { name: "Edit Publication" })).toBeInTheDocument();
    expect(screen.getByLabelText("Paper URL")).toHaveFocus();
  });

  it("deletes only after confirmation", async () => {
    vi.mocked(deletePublication).mockResolvedValue({ success: true, message: "Deleted" });
    const user = setup();
    await user.click(within(rowOf(partial.title)).getByRole("button", { name: "More actions" }));
    await user.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(deletePublication).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(screen.queryByText(partial.title)).not.toBeInTheDocument());
    expect(deletePublication).toHaveBeenCalledWith("p2");
  });
});

describe("publication form", () => {
  const openCreate = async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Add Publication" }));
    return user;
  };

  it("saves comma-separated lists and adds the paper to the list", async () => {
    vi.mocked(createPublication).mockResolvedValue({
      success: true,
      message: "Created",
      data: { ...partial, _id: "p3", title: "New Paper" },
    });
    const user = await openCreate();
    await user.type(screen.getByLabelText(/Title/), "New Paper");
    await user.click(within(screen.getByRole("dialog")).getByRole("radio", { name: "Published" }));
    await user.type(screen.getByLabelText(/Authors/), "Apurbo Kumar, Susmoy Halder{Enter}");
    await user.type(screen.getByLabelText(/Tags/), "soil, boosting,");
    expect(createPublication).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Save Publication" }));

    expect(await screen.findByRole("button", { name: "New Paper" })).toBeInTheDocument();
    expect(createPublication).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "New Paper",
        status: "published",
        authors: ["Apurbo Kumar", "Susmoy Halder"],
        tags: ["soil", "boosting"],
        date: expect.any(Date),
      }),
    );
  });

  it("turns a pasted multi-line list into comma-separated items", async () => {
    const user = await openCreate();
    await user.click(screen.getByLabelText(/Authors/));
    await user.paste("A One\nB Two\nC Three");
    expect(screen.getByLabelText(/Authors/)).toHaveValue("A One, B Two, C Three");
    await user.click(screen.getByRole("button", { name: "Remove B Two" }));
    expect(screen.getByLabelText(/Authors/)).toHaveValue("A One, C Three");
  });

  it("shows a visible error and focuses the missing field", async () => {
    const user = await openCreate();
    await user.type(screen.getByLabelText(/Title/), "New Paper");
    await user.type(screen.getByLabelText(/Authors/), " , ");
    await user.click(screen.getByRole("button", { name: "Save Publication" }));
    expect(await screen.findByText("At least one author is required.")).toBeInTheDocument();
    expect(screen.getByLabelText(/Authors/)).toHaveFocus();
    expect(createPublication).not.toHaveBeenCalled();
  });

  it.each([
    ["a rejected save", () => vi.mocked(createPublication).mockResolvedValue({ success: false, message: "Unauthorized." }), "Unauthorized."],
    ["a network failure", () => vi.mocked(createPublication).mockRejectedValue(new Error("offline")), "Could not save. Please try again."],
  ])("keeps the form open after %s", async (_name, mockAction, message) => {
    mockAction();
    const user = await openCreate();
    await user.type(screen.getByLabelText(/Title/), "New Paper");
    await user.type(screen.getByLabelText(/Authors/), "Apurbo Kumar");
    await user.click(screen.getByRole("button", { name: "Save Publication" }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText(/Title/)).toHaveValue("New Paper");
    expect(screen.getByRole("button", { name: "Save Publication" })).toBeEnabled();
  });

  it("loads an existing paper and saves the edit in place", async () => {
    vi.mocked(updatePublication).mockResolvedValue({
      success: true,
      message: "Updated",
      data: { ...complete, authors: ["A One", "B Two", "C Three"] },
    });
    const user = setup();
    await user.click(within(rowOf(complete.title)).getByRole("button", { name: "Edit" }));
    expect(screen.getByLabelText(/Authors/)).toHaveValue("A One, B Two");
    await user.type(screen.getByLabelText(/Authors/), ", C Three");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByText("A One, B Two, C Three")).toBeInTheDocument();
    expect(updatePublication).toHaveBeenCalledWith(
      "p1",
      expect.objectContaining({ authors: ["A One", "B Two", "C Three"], tags: ["iot"], status: "published" }),
    );
  });
});
