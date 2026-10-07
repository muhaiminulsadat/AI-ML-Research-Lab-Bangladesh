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

  it("renders recipient email and accessible 6 digit inputs", () => {
    render(<OtpVerificationForm {...defaultProps} />);

    expect(screen.getByText("test@example.com")).toBeInTheDocument();
    const inputs = screen.getAllByRole("textbox");
    expect(inputs).toHaveLength(6);
    expect(inputs[0]).toHaveAttribute("aria-label", "Digit 1 of 6");
    expect(inputs[0]).toHaveAttribute("autocomplete", "one-time-code");
    expect(screen.getByRole("button", { name: /verify & continue/i })).toBeDisabled();
  });

  it("calls onBack when clicking edit email button", async () => {
    render(<OtpVerificationForm {...defaultProps} />);

    const backBtn = screen.getByRole("button", { name: /edit email/i });
    fireEvent.click(backBtn);

    expect(defaultProps.onBack).toHaveBeenCalled();
  });

  it("auto-submits when 6 digits are typed and navigates on success", async () => {
    mockVerifyEmail.mockImplementation((_params, callbacks) => {
      callbacks.onSuccess?.();
    });

    const user = userEvent.setup();
    render(<OtpVerificationForm {...defaultProps} />);

    const inputs = screen.getAllByRole("textbox");
    for (let i = 0; i < 6; i++) {
      await user.type(inputs[i], String(i + 1));
    }

    expect(mockVerifyEmail).toHaveBeenCalledWith(
      { email: "test@example.com", otp: "123456" },
      expect.any(Object)
    );
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
  });

  it("handles verification failure properly without crashing", async () => {
    mockVerifyEmail.mockImplementation((_params, callbacks) => {
      callbacks.onError?.({ error: { message: "Invalid code" } });
    });

    const user = userEvent.setup();
    render(<OtpVerificationForm {...defaultProps} />);

    const inputs = screen.getAllByRole("textbox");
    for (let i = 0; i < 6; i++) {
      await user.type(inputs[i], "9");
    }

    expect(mockVerifyEmail).toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("handles pasting code with hyphens or spaces and auto-submits", async () => {
    mockVerifyEmail.mockImplementation((_params, callbacks) => {
      callbacks.onSuccess?.();
    });

    render(<OtpVerificationForm {...defaultProps} />);

    const inputs = screen.getAllByRole("textbox");
    fireEvent.paste(inputs[0], {
      clipboardData: {
        getData: () => "654-321",
      },
    });

    expect(inputs[0]).toHaveValue("6");
    expect(inputs[1]).toHaveValue("5");
    expect(inputs[2]).toHaveValue("4");
    expect(inputs[3]).toHaveValue("3");
    expect(inputs[4]).toHaveValue("2");
    expect(inputs[5]).toHaveValue("1");

    expect(mockVerifyEmail).toHaveBeenCalledWith(
      { email: "test@example.com", otp: "654321" },
      expect.any(Object)
    );
  });
});
