// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPublications } from "@/actions/publication.action";
import type { Publication } from "@/lib/research";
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
  beforeEach(() => vi.clearAllMocks());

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

  it("shows paper details with the abstract only on the lead card", async () => {
    await renderWith([make("1"), make("2")]);
    expect(screen.getAllByText("Apurbo Kumar, Susmoy Halder")).toHaveLength(2);
    expect(screen.getAllByText("ICCE 2026")).toHaveLength(2);
    expect(screen.getByText("Abstract 1")).toBeInTheDocument();
    expect(screen.queryByText("Abstract 2")).not.toBeInTheDocument();
  });

  it("handles a paper without date, venue or tags", async () => {
    await renderWith([make("1", { date: null, venue: undefined, tags: [] })]);
    expect(screen.getByText("Undated")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Topics" })).not.toBeInTheDocument();
  });

  it("renders nothing without papers or when loading fails", async () => {
    expect((await renderWith([])).container).toBeEmptyDOMElement();
    vi.mocked(getPublications).mockResolvedValue({ success: false, message: "down" });
    expect(await LatestResearchSection()).toBeNull();
  });
});
