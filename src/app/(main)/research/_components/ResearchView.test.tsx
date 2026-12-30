// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import toast from "react-hot-toast";
import type { Publication } from "@/lib/research";
import { useResearchFilterStore } from "@/stores/researchFilter.store";
import ResearchView from "./ResearchView";

vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const pubs: Publication[] = [
  {
    _id: "a",
    title: "Offline IoT Health Monitor",
    authors: ["Rahman", "Dhar"],
    status: "published",
    venue: "ICCIT",
    date: "2026-06-01",
    abstract: "Edge first monitoring.",
    paperUrl: "https://paper.pdf",
    codeUrl: "https://github.com/x",
    tags: ["IoT"],
  },
  { _id: "b", title: "Bangla LLM", authors: ["Sadat"], status: "ongoing", date: "2025-03-01", tags: ["NLP"] },
];

describe("ResearchView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useResearchFilterStore.getState().reset();
    useResearchFilterStore.setState({ expanded: [] });
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
  });

  it("renders the ledger, year groups and paper links", () => {
    render(<ResearchView publications={pubs} />);
    expect(screen.getByRole("heading", { level: 1, name: "Research" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "2026" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "2025" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open paper" })).toHaveAttribute("href", "https://paper.pdf");
    expect(screen.getByRole("link", { name: "Offline IoT Health Monitor" })).toHaveAttribute("href", "https://paper.pdf");
    expect(screen.getByRole("link", { name: "Open code" })).toHaveAttribute("href", "https://github.com/x");
    expect(screen.getByRole("link", { name: /2025/ })).toHaveAttribute("href", "#year-2025");
  });

  it("filters by status", async () => {
    render(<ResearchView publications={pubs} />);
    await userEvent.click(screen.getByRole("radio", { name: /In progress/ }));
    expect(screen.queryByText("Offline IoT Health Monitor")).not.toBeInTheDocument();
    expect(screen.getByText("Bangla LLM")).toBeInTheDocument();
  });

  it("filters by topic from the toolbar and clears it", async () => {
    render(<ResearchView publications={pubs} />);
    await userEvent.click(within(screen.getByRole("navigation", { name: "Topics" })).getByRole("button", { name: /NLP/ }));
    expect(screen.queryByText("Offline IoT Health Monitor")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Clear/ }));
    expect(screen.getByText("Offline IoT Health Monitor")).toBeInTheDocument();
  });

  it("shows an empty state with a clear button when nothing matches", async () => {
    render(<ResearchView publications={pubs} />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Search papers" }), "zzz");
    expect(screen.getByText("No papers match.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Bangla LLM")).toBeInTheDocument();
  });

  it("shows only an author's papers when their name is tapped and undoes it", async () => {
    render(<ResearchView publications={pubs} />);
    await userEvent.click(screen.getByRole("button", { name: "Sadat" }));
    expect(screen.queryByText("Offline IoT Health Monitor")).not.toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search papers" })).toHaveValue("Sadat");
    await userEvent.click(screen.getByRole("button", { name: "Sadat" }));
    expect(screen.getByText("Offline IoT Health Monitor")).toBeInTheDocument();
  });

  it("clears the search from the field", async () => {
    render(<ResearchView publications={pubs} />);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
    await userEvent.type(screen.getByRole("searchbox", { name: "Search papers" }), "bangla");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("Offline IoT Health Monitor")).toBeInTheDocument();
  });

  it("copies a citation", async () => {
    render(<ResearchView publications={pubs} />);
    await userEvent.click(screen.getAllByRole("button", { name: "Copy citation" })[0]);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('Rahman, Dhar. "Offline IoT Health Monitor." ICCIT, 2026.');
    expect(toast.success).toHaveBeenCalledWith("Citation copied");
  });

  it("expands and collapses an abstract", async () => {
    render(<ResearchView publications={pubs} />);
    const toggle = screen.getByRole("button", { name: /Read more/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(screen.getByRole("button", { name: /Show less/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("hides the index when there are no topics and a single year", () => {
    render(<ResearchView publications={[{ ...pubs[0], tags: [] }]} />);
    expect(screen.queryByRole("navigation", { name: "Topics" })).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Years" })).not.toBeInTheDocument();
    expect(screen.getByText("Offline IoT Health Monitor")).toBeInTheDocument();
  });

  it("renders a generated cover with venue code and date", () => {
    render(<ResearchView publications={[{ ...pubs[0], venue: "Conference on IoT (ICCBI)" }, { ...pubs[1], date: null }]} />);
    expect(screen.getByText("ICCBI")).toBeInTheDocument();
    expect(screen.getByText("Jun")).toBeInTheDocument();
    const undatedCard = screen.getAllByRole("article").find((el) => within(el).queryByText("Bangla LLM"));
    expect(within(undatedCard as HTMLElement).getByText("Undated")).toBeInTheDocument();
  });

  it("renders an empty archive without a clear button", () => {
    render(<ResearchView publications={[]} />);
    expect(screen.getByText("No papers yet.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear filters" })).not.toBeInTheDocument();
  });
});
