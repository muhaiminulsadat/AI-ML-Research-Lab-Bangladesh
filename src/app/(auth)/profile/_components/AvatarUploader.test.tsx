// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import toast from "react-hot-toast";
import type { UploadResponse } from "@imagekit/next";
import { uploadToImageKit } from "@/lib/imagekitUpload";
import AvatarUploader from "./AvatarUploader";

vi.mock("@/lib/imagekitUpload", () => ({ uploadToImageKit: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const props = { imageUrl: "", name: "Ada Lovelace", folder: "profiles", fileName: "profile-u1" };
const uploaded = (url: string): UploadResponse => ({
  url,
  $ResponseMetadata: { statusCode: 200, requestId: "r", headers: {} },
});
const png = new File(["x"], "me.png", { type: "image/png" });

describe("AvatarUploader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    URL.createObjectURL = vi.fn(() => "blob:preview");
    URL.revokeObjectURL = vi.fn();
  });

  it("shows initials and an accessible change button", () => {
    render(<AvatarUploader {...props} onUploaded={vi.fn()} />);
    expect(screen.getByText("AL")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change profile photo" })).toBeEnabled();
  });

  it("uploads a picked image and hands the url back", async () => {
    vi.mocked(uploadToImageKit).mockResolvedValue(uploaded("https://ik.io/me.png?t=1"));
    const onUploaded = vi.fn();
    render(<AvatarUploader {...props} onUploaded={onUploaded} />);
    await userEvent.upload(screen.getByTestId("avatar-input"), png);
    await waitFor(() => expect(onUploaded).toHaveBeenCalledWith("https://ik.io/me.png?t=1"));
    expect(uploadToImageKit).toHaveBeenCalledWith(
      expect.objectContaining({ file: png, folder: "profiles", fileName: "profile-u1", useUniqueFileName: false }),
    );
  });

  it("rejects non-image files without uploading", async () => {
    render(<AvatarUploader {...props} onUploaded={vi.fn()} />);
    await userEvent.upload(screen.getByTestId("avatar-input"), new File(["x"], "a.pdf", { type: "application/pdf" }), {
      applyAccept: false,
    });
    expect(toast.error).toHaveBeenCalledWith("Choose an image file");
    expect(uploadToImageKit).not.toHaveBeenCalled();
  });

  it("reports an upload or save failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(uploadToImageKit).mockResolvedValue(uploaded("u"));
    const onUploaded = vi.fn().mockRejectedValue(new Error("Save failed"));
    render(<AvatarUploader {...props} onUploaded={onUploaded} />);
    await userEvent.upload(screen.getByTestId("avatar-input"), png);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Save failed"));
    expect(screen.getByRole("button", { name: "Change profile photo" })).toBeEnabled();
  });

  it("is disabled when the form is busy", () => {
    render(<AvatarUploader {...props} disabled onUploaded={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Change profile photo" })).toBeDisabled();
  });
});
