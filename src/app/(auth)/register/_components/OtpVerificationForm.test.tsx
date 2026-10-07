// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OtpVerificationForm from "./OtpVerificationForm";

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

const mockVerifyEmail = vi.fn();
const mockSendVerificationOtp = vi.fn();

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    emailOtp: {
      verifyEmail: (...args: any[]) => mockVerifyEmail(...args),
      sendVerificationOtp: (...args: any[]) => mockSendVerificationOtp(...args),
    },
  },
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("OtpVerificationForm", () => {
  const defaultProps = {
    email: "test@example.com",
    onBack: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders recipient email and accessible input", () => {
    render(<OtpVerificationForm {...defaultProps} />);

    expect(screen.getByText("test@example.com")).toBeInTheDocument();
    const input = screen.getByRole("textbox");
    expect(input).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /verify & continue/i })).toBeDisabled();
  });

  it("calls onBack when clicking edit email button", () => {
    render(<OtpVerificationForm {...defaultProps} />);

    const backBtn = screen.getByRole("button", { name: /edit email/i });
    fireEvent.click(backBtn);

    expect(defaultProps.onBack).toHaveBeenCalled();
  });

  it("auto-submits when 6 digits are entered and navigates on success", async () => {
    mockVerifyEmail.mockImplementation((_params, callbacks) => {
      callbacks.onSuccess?.();
    });

    const user = userEvent.setup();
    render(<OtpVerificationForm {...defaultProps} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "123456");

    expect(mockVerifyEmail).toHaveBeenCalledWith(
      { email: "test@example.com", otp: "123456" },
      expect.any(Object)
    );
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
  });

  it("handles verification failure properly without navigating", async () => {
    mockVerifyEmail.mockImplementation((_params, callbacks) => {
      callbacks.onError?.({ error: { message: "Invalid code" } });
    });

    const user = userEvent.setup();
    render(<OtpVerificationForm {...defaultProps} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "999999");

    expect(mockVerifyEmail).toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("handles pasting 6 digit code and auto-submits", async () => {
    mockVerifyEmail.mockImplementation((_params, callbacks) => {
      callbacks.onSuccess?.();
    });

    const user = userEvent.setup();
    render(<OtpVerificationForm {...defaultProps} />);

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "654321" } });

    await waitFor(() => {
      expect(mockVerifyEmail).toHaveBeenCalledWith(
        { email: "test@example.com", otp: "654321" },
        expect.any(Object)
      );
    });
  });
});
