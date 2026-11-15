// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import toast from "react-hot-toast";
import CopyMemberId from "./CopyMemberId";

vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

describe("CopyMemberId", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the member id", () => {
    render(<CopyMemberId memberId="ML-0042" />);
    expect(screen.getByRole("button", { name: "Copy member ID ML-0042" })).toHaveTextContent("ML-0042");
  });

  it("copies the id and confirms", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    render(<CopyMemberId memberId="ML-0042" />);
    await user.click(screen.getByRole("button", { name: "Copy member ID ML-0042" }));
    expect(writeText).toHaveBeenCalledWith("ML-0042");
    expect(toast.success).toHaveBeenCalledWith("Member ID copied");
  });

  it("reports a failed copy", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    render(<CopyMemberId memberId="ML-0042" />);
    await user.click(screen.getByRole("button", { name: "Copy member ID ML-0042" }));
    expect(toast.error).toHaveBeenCalledWith("Copy failed");
    expect(toast.success).not.toHaveBeenCalled();
  });
});
