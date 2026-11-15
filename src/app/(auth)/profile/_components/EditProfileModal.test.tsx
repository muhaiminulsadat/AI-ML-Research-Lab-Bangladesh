// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import toast from "react-hot-toast";
import { updateProfile } from "@/actions/user.action";
import type { ProfileUser } from "@/lib/profile";
import EditProfileModal from "./EditProfileModal";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("@/actions/user.action", () => ({ updateProfile: vi.fn() }));
vi.mock("@/lib/auth-client", () => ({ authClient: { getSession: vi.fn() } }));
vi.mock("@/lib/imagekitUpload", () => ({ uploadToImageKit: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const user: ProfileUser = {
  id: "u1",
  name: "Ada Lovelace",
  email: "ada@lab.dev",
  university: "BUET",
  bio: "Hello",
  researchInterests: ["ML"],
  socialLinks: { github: "", linkedin: "", googleScholar: "" },
};

function setup() {
  const onClose = vi.fn();
  render(<EditProfileModal open onClose={onClose} user={user} coverPhoto={null} />);
  return { onClose, save: () => screen.getByRole("button", { name: "Save changes" }) };
}

describe("EditProfileModal", () => {
  beforeEach(() => vi.clearAllMocks());

  it("opens with the user's values and save disabled until something changes", () => {
    const { save } = setup();
    expect(screen.getByRole("dialog", { name: "Edit profile" })).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("Ada Lovelace");
    expect(screen.getByLabelText("Bio")).toHaveValue("Hello");
    expect(save()).toBeDisabled();
  });

  it("mirrors the name live in the header", async () => {
    setup();
    const name = screen.getByLabelText("Name");
    await userEvent.clear(name);
    await userEvent.type(name, "Grace Hopper");
    expect(screen.getByText("Grace Hopper")).toBeInTheDocument();
  });

  it("blocks submit with inline errors and focuses the first invalid field", async () => {
    const { save } = setup();
    await userEvent.clear(screen.getByLabelText("Name"));
    await userEvent.type(screen.getByLabelText("Name"), "A");
    await userEvent.type(screen.getByLabelText("GitHub"), "nope");
    await userEvent.click(save());
    expect(screen.getByText("Name must be at least 2 characters.")).toBeInTheDocument();
    expect(screen.getByText("Invalid URL format.")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveFocus();
    expect(updateProfile).not.toHaveBeenCalled();
  });

  it("clears an error as soon as the field is fixed", async () => {
    const { save } = setup();
    await userEvent.type(screen.getByLabelText("GitHub"), "nope");
    await userEvent.click(save());
    await userEvent.clear(screen.getByLabelText("GitHub"));
    await userEvent.type(screen.getByLabelText("GitHub"), "https://github.com/ada");
    expect(screen.queryByText("Invalid URL format.")).not.toBeInTheDocument();
  });

  it("saves the edited values, refreshes and closes", async () => {
    vi.mocked(updateProfile).mockResolvedValue({ success: true, data: null });
    const { save, onClose } = setup();
    await userEvent.type(screen.getByLabelText("Interests"), "NLP{Enter}");
    await userEvent.click(save());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(updateProfile).toHaveBeenCalledWith(expect.objectContaining({ name: "Ada Lovelace", researchInterests: ["ML", "NLP"] }));
    expect(toast.success).toHaveBeenCalledWith("Profile updated!");
    expect(refresh).toHaveBeenCalled();
  });

  it("keeps the dialog open and reports a server error", async () => {
    vi.mocked(updateProfile).mockResolvedValue({ success: false, error: "Nope" });
    const { save, onClose } = setup();
    await userEvent.type(screen.getByLabelText("Bio"), "!");
    await userEvent.click(save());
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Nope"));
    expect(onClose).not.toHaveBeenCalled();
    expect(save()).toBeEnabled();
  });

  it("closes from Cancel", async () => {
    const { onClose } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });
});
