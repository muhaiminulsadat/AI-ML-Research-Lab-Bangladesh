import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockGetSession, mockSignOut, mockRedirect, mockHeaders } = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockSignOut: vi.fn(),
  mockRedirect: vi.fn(),
  mockHeaders: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock("next/headers", () => ({
  headers: () => mockHeaders(),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => mockRedirect(url),
}));

vi.mock("@/lib/db", () => ({
  default: vi.fn().mockResolvedValue({
    connection: {
      getClient: () => ({
        db: () => ({}),
      }),
    },
  }),
}));

vi.mock("better-auth", () => ({
  betterAuth: vi.fn(() => ({
    api: {
      getSession: mockGetSession,
      signOut: mockSignOut,
    },
    $Infer: {
      Session: {},
    },
  })),
}));

vi.mock("better-auth/adapters/mongodb", () => ({
  mongodbAdapter: vi.fn(),
}));

vi.mock("better-auth/next-js", () => ({
  nextCookies: vi.fn(),
}));

vi.mock("better-auth/plugins", () => ({
  admin: vi.fn(),
  emailOTP: vi.fn(),
  createAccessControl: vi.fn(() => ({
    newRole: vi.fn(),
  })),
}));

vi.mock("better-auth/plugins/admin/access", () => ({
  adminAc: { statements: {} },
  defaultStatements: {},
}));

import { getCurrentUser, signOut } from "./auth";

describe("auth utility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getCurrentUser", () => {
    it("returns user when session is found", async () => {
      const mockUser = { id: "123", email: "test@example.com", name: "Test User" };
      mockGetSession.mockResolvedValueOnce({ user: mockUser });

      const result = await getCurrentUser();

      expect(mockGetSession).toHaveBeenCalledWith({
        headers: expect.any(Headers),
      });
      expect(result).toEqual({ user: mockUser });
    });

    it("returns null user when session is null", async () => {
      mockGetSession.mockResolvedValueOnce(null);

      const result = await getCurrentUser();

      expect(mockGetSession).toHaveBeenCalledWith({
        headers: expect.any(Headers),
      });
      expect(result).toEqual({ user: null });
    });
  });

  describe("signOut", () => {
    it("redirects to login on successful sign out", async () => {
      mockSignOut.mockResolvedValueOnce({ success: true });

      await signOut();

      expect(mockSignOut).toHaveBeenCalledWith({
        headers: expect.any(Headers),
      });
      expect(mockRedirect).toHaveBeenCalledWith("/login");
    });

    it("throws error when sign out fails", async () => {
      mockSignOut.mockResolvedValueOnce({ success: false });

      await expect(signOut()).rejects.toThrow("Sign out failed");
      expect(mockSignOut).toHaveBeenCalledWith({
        headers: expect.any(Headers),
      });
    });
  });
});
