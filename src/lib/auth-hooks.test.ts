import { describe, it, expect, vi, beforeEach } from "vitest";
import { APIError } from "better-auth/api";
import {
  assertEmailNotRegistered,
  EXISTING_USER_MESSAGE,
  SIGN_UP_EMAIL_PATH,
} from "./auth-hooks";

const findUserByEmail = vi.fn();

describe("assertEmailNotRegistered", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects sign-up when the email already belongs to a user", async () => {
    findUserByEmail.mockResolvedValueOnce({ user: { id: "u1" } });

    const promise = assertEmailNotRegistered(
      SIGN_UP_EMAIL_PATH,
      { email: "taken@example.com" },
      findUserByEmail
    );

    await expect(promise).rejects.toBeInstanceOf(APIError);
    await expect(promise).rejects.toThrow(EXISTING_USER_MESSAGE);
  });

  it("allows sign-up when no user exists for the email", async () => {
    findUserByEmail.mockResolvedValueOnce(null);

    await expect(
      assertEmailNotRegistered(
        SIGN_UP_EMAIL_PATH,
        { email: "new@example.com" },
        findUserByEmail
      )
    ).resolves.toBeUndefined();
    expect(findUserByEmail).toHaveBeenCalledWith("new@example.com");
  });

  it("normalizes email casing and whitespace before lookup", async () => {
    findUserByEmail.mockResolvedValueOnce({ user: { id: "u1" } });

    await expect(
      assertEmailNotRegistered(
        SIGN_UP_EMAIL_PATH,
        { email: "  Taken@Example.COM " },
        findUserByEmail
      )
    ).rejects.toThrow(EXISTING_USER_MESSAGE);
    expect(findUserByEmail).toHaveBeenCalledWith("taken@example.com");
  });

  it("ignores other auth endpoints", async () => {
    await assertEmailNotRegistered(
      "/sign-in/email",
      { email: "taken@example.com" },
      findUserByEmail
    );

    expect(findUserByEmail).not.toHaveBeenCalled();
  });

  it("skips lookup when email is missing or empty", async () => {
    await assertEmailNotRegistered(SIGN_UP_EMAIL_PATH, undefined, findUserByEmail);
    await assertEmailNotRegistered(SIGN_UP_EMAIL_PATH, { email: "  " }, findUserByEmail);
    await assertEmailNotRegistered(SIGN_UP_EMAIL_PATH, { email: 42 }, findUserByEmail);

    expect(findUserByEmail).not.toHaveBeenCalled();
  });

  it("propagates lookup failures instead of swallowing them", async () => {
    findUserByEmail.mockRejectedValueOnce(new Error("db down"));

    await expect(
      assertEmailNotRegistered(
        SIGN_UP_EMAIL_PATH,
        { email: "x@example.com" },
        findUserByEmail
      )
    ).rejects.toThrow("db down");
  });
});
