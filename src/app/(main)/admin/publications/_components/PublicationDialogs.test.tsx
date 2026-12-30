// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster } from "@/components/ui/sonner";
import { createPublication, updatePublication } from "@/actions/publication.action";
import CreatePublicationDialog from "./CreatePublicationDialog";
import EditPublicationDialog from "./EditPublicationDialog";

vi.mock("@/actions/publication.action", () => ({
  createPublication: vi.fn(),
  updatePublication: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe("CreatePublicationDialog", () => {
  const setup = () => {
    const onOpenChange = vi.fn();
    const onSuccess = vi.fn();
    render(
      <>
        <CreatePublicationDialog open onOpenChange={onOpenChange} onSuccess={onSuccess} />
        <Toaster />
      </>,
    );
    return { user: userEvent.setup(), onOpenChange, onSuccess };
  };

  it("saves comma-separated authors and tags as separate items", async () => {
    vi.mocked(createPublication).mockResolvedValue({ success: true, message: "Created", data: { _id: "1" } });
    const { user, onOpenChange, onSuccess } = setup();

    await user.type(screen.getByLabelText(/title/i), "Liquefaction");
    await user.type(screen.getByLabelText(/authors/i), "Apurbo Kumar, Susmoy Halder");
    await user.type(screen.getByLabelText(/tags/i), "liquefaction, gradient-boosting,");
    await user.click(screen.getByRole("button", { name: "Save Publication" }));

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(createPublication).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Liquefaction",
        authors: ["Apurbo Kumar", "Susmoy Halder"],
        tags: ["liquefaction", "gradient-boosting"],
      }),
    );
    expect(onSuccess).toHaveBeenCalledWith({ _id: "1" });
  });

  it("does not submit when Enter is pressed in the authors field", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/title/i), "Liquefaction");
    await user.type(screen.getByLabelText(/authors/i), "Apurbo Kumar{Enter}");

    expect(createPublication).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/authors/i)).toHaveValue("Apurbo Kumar");
  });

  it("removes one author without touching the others", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/authors/i), "A One, B Two, C Three");
    await user.click(screen.getByRole("button", { name: "Remove B Two" }));

    expect(screen.getByLabelText(/authors/i)).toHaveValue("A One, C Three");
  });

  it("shows a visible error when authors contain only commas", async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/title/i), "Liquefaction");
    await user.type(screen.getByLabelText(/authors/i), " , ");
    await user.click(screen.getByRole("button", { name: "Save Publication" }));

    expect(await screen.findByText("At least one author is required.")).toBeInTheDocument();
    expect(createPublication).not.toHaveBeenCalled();
  });

  it("shows the server error and keeps the form open", async () => {
    vi.mocked(createPublication).mockResolvedValue({ success: false, message: "Unauthorized." });
    const { user, onOpenChange } = setup();
    await user.type(screen.getByLabelText(/title/i), "Liquefaction");
    await user.type(screen.getByLabelText(/authors/i), "Apurbo Kumar");
    await user.click(screen.getByRole("button", { name: "Save Publication" }));

    expect(await screen.findByText("Unauthorized.")).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("EditPublicationDialog", () => {
  it("loads existing lists as comma-separated text and saves edits", async () => {
    vi.mocked(updatePublication).mockResolvedValue({ success: true, message: "Updated", data: { _id: "p1" } });
    const user = userEvent.setup();
    const publication = { _id: "p1", title: "IoT", authors: ["A One", "B Two"], tags: ["iot"] };
    render(<EditPublicationDialog publication={publication} open onOpenChange={vi.fn()} onSuccess={vi.fn()} />);

    const authors = screen.getByLabelText(/authors/i);
    await waitFor(() => expect(authors).toHaveValue("A One, B Two"));
    expect(screen.getByLabelText(/tags/i)).toHaveValue("iot");

    await user.type(authors, ", C Three");
    await user.click(screen.getByRole("button", { name: /save|update/i }));

    await waitFor(() =>
      expect(updatePublication).toHaveBeenCalledWith(
        "p1",
        expect.objectContaining({ authors: ["A One", "B Two", "C Three"], tags: ["iot"] }),
      ),
    );
  });
});
