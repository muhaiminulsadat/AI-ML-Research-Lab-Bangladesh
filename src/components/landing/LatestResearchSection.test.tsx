// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPublications } from "@/actions/publication.action";
import type { Publication } from "@/lib/research";
import { useResearchThreadsStore } from "@/stores/researchThreads.store";
import LatestResearchSection from "./LatestResearchSection";

vi.mock("@/actions/publication.action", () => ({ getPublications: vi.fn() }));

const make = (id: string, over: Partial<Publication> = {}): Publication => ({
  _id: id,
  title: `Paper ${id}`,
  authors: ["Apurbo Kumar", "Susmoy Halder"],
  status: "published",
  venue: "Civil Conference (ICCE 2026)",
  date: "2026-12-17",
  abstract: `Abstract ${id}`,
  tags: ["soil"],
  ...over,
});
const renderWith = async (data: Publication[]) => {
  vi.mocked(getPublications).mockResolvedValue({ success: true, data });
  return render(await LatestResearchSection());
};

describe("LatestResearchSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useResearchThreadsStore.getState().reset();
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  });

  it("requests published papers and shows the first three in order", async () => {
    await renderWith([make("1"), make("2"), make("3"), make("4")]);
    expect(getPublications).toHaveBeenCalledWith(false, "published");
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Paper 1", "Paper 2", "Paper 3"]);
    expect(screen.getByRole("link", { name: "View all research" })).toHaveAttribute("href", "/research");
  });

  it("links to the paper when it has one and to research otherwise", async () => {
    await renderWith([make("1", { paperUrl: "https://paper.pdf" }), make("2")]);
    expect(screen.getByRole("link", { name: "Paper 1" })).toHaveAttribute("href", "https://paper.pdf");
    expect(screen.getByRole("link", { name: "Paper 2" })).toHaveAttribute("href", "/research");
  });

  it("lists each author once across papers", async () => {
    await renderWith([make("1"), make("2", { authors: ["Apurbo Kumar", "Swarup Dhar"] })]);
    const people = within(screen.getByRole("list", { name: "Authors" })).getAllByRole("button");
    expect(people.map((p) => p.textContent)).toEqual(["Apurbo Kumar", "Susmoy Halder", "Swarup Dhar"]);
  });

  it("pins and unpins an author", async () => {
    const user = userEvent.setup();
    await renderWith([make("1")]);
    const author = screen.getByRole("button", { name: "Susmoy Halder" });
    await user.click(author);
    expect(author).toHaveAttribute("aria-pressed", "true");
    await user.click(author);
    expect(author).toHaveAttribute("aria-pressed", "false");
  });

  it("summarises authors beyond the limit", async () => {
    await renderWith([make("1", { authors: Array.from({ length: 15 }, (_, i) => `Author ${i}`) })]);
    const list = within(screen.getByRole("list", { name: "Authors" }));
    expect(list.getAllByRole("button")).toHaveLength(12);
    expect(list.getByText("3 more")).toBeInTheDocument();
  });

  it("handles a paper without date, venue, abstract or tags", async () => {
    await renderWith([make("1", { date: null, venue: undefined, abstract: undefined, tags: [] })]);
    expect(screen.getByText("Undated")).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Papers by author" })).getByRole("button", { name: "Paper 1" })).toBeInTheDocument();
  });

  it("renders nothing without papers or when loading fails", async () => {
    expect((await renderWith([])).container).toBeEmptyDOMElement();
    vi.mocked(getPublications).mockResolvedValue({ success: false, message: "down" });
    expect(await LatestResearchSection()).toBeNull();
  });
});
