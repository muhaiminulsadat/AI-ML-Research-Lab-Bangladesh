import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockGetSession, mockSignOut, mockRedirect, mockHeaders, captured } = vi.hoisted(() => {
  process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
  process.env.GOOGLE_CLIENT_SECRET = "test-google-client-secret";
  return {
    mockGetSession: vi.fn(),
    mockSignOut: vi.fn(),
    mockRedirect: vi.fn(),
    mockHeaders: vi.fn().mockResolvedValue(new Headers()),
    captured: { config: null as any },
  };
});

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
  betterAuth: vi.fn((config: unknown) => {
    captured.config = config;
    return {
      api: {
        getSession: mockGetSession,
        signOut: mockSignOut,
      },
      $Infer: {
        Session: {},
      },
    };
  }),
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
import { authBeforeHook } from "./auth-hooks";

describe("auth utility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Google provider config", () => {
    it("configures Google with credentials from env", () => {
      expect(captured.config.socialProviders.google).toEqual({
        clientId: "test-google-client-id",
        clientSecret: "test-google-client-secret",
        prompt: "select_account",
      });
    });

    it("keeps email and password sign-in enabled alongside Google", () => {
      expect(captured.config.emailAndPassword.enabled).toBe(true);
      expect(captured.config.emailAndPassword.requireEmailVerification).toBe(true);
    });

    it("registers the before hook that blocks duplicate sign-ups", () => {
      expect(captured.config.hooks.before).toBe(authBeforeHook);
    });

    it("rate limits the social sign-in endpoint", () => {
      expect(captured.config.rateLimit.customRules["/api/auth/sign-in/social"]).toEqual({
        window: 60,
        max: 10,
      });
    });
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
