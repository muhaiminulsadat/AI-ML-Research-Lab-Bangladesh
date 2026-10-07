// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import GoogleSignInButton from "./GoogleSignInButton";

const { mockSocial } = vi.hoisted(() => ({ mockSocial: vi.fn() }));

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: {
      social: (...args: unknown[]) => mockSocial(...args),
    },
  },
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const getButton = () => screen.getByRole("button", { name: /continue with google/i });

describe("GoogleSignInButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts Google sign-in with the given callback URL", async () => {
    mockSocial.mockResolvedValueOnce({ data: { url: "https://accounts.google.com" }, error: null });
    render(<GoogleSignInButton callbackURL="/dashboard" />);

    await userEvent.click(getButton());

    expect(mockSocial).toHaveBeenCalledWith({ provider: "google", callbackURL: "/dashboard" });
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("stays disabled while redirecting to Google", async () => {
    mockSocial.mockResolvedValueOnce({ data: { url: "https://accounts.google.com" }, error: null });
    render(<GoogleSignInButton callbackURL="/dashboard" />);

    await userEvent.click(getButton());

    await waitFor(() => expect(getButton()).toBeDisabled());
  });

  it("shows the error and re-enables when sign-in returns an error", async () => {
    mockSocial.mockResolvedValueOnce({ data: null, error: { message: "Provider not found" } });
    render(<GoogleSignInButton callbackURL="/dashboard" />);

    await userEvent.click(getButton());

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Provider not found"));
    expect(getButton()).toBeEnabled();
  });

  it("falls back to a default message when the error has none", async () => {
    mockSocial.mockResolvedValueOnce({ data: null, error: {} });
    render(<GoogleSignInButton callbackURL="/dashboard" />);

    await userEvent.click(getButton());

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Google sign-in failed."));
  });

  it("shows the error and re-enables when the request throws", async () => {
    mockSocial.mockRejectedValueOnce(new Error("Network error"));
    render(<GoogleSignInButton callbackURL="/dashboard" />);

    await userEvent.click(getButton());

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Network error"));
    expect(getButton()).toBeEnabled();
  });

  it("does not start sign-in when disabled", async () => {
    render(<GoogleSignInButton callbackURL="/dashboard" disabled />);

    expect(getButton()).toBeDisabled();
    await userEvent.click(getButton());

    expect(mockSocial).not.toHaveBeenCalled();
  });

  it("resets loading state when the page is restored from bfcache or shown again", async () => {
    mockSocial.mockResolvedValueOnce({ data: { url: "https://accounts.google.com" }, error: null });
    render(<GoogleSignInButton callbackURL="/dashboard" />);

    await userEvent.click(getButton());
    await waitFor(() => expect(getButton()).toBeDisabled());

    window.dispatchEvent(new Event("pageshow"));
    await waitFor(() => expect(getButton()).toBeEnabled());
  });
});
