import { describe, it, expect, vi, beforeEach } from "vitest";

const mockSendEmail = vi.fn();

vi.mock("./EmailFactory.js", () => {
  return {
    EmailFactory: {
      getInstance: vi.fn(() => ({
        sendEmail: mockSendEmail,
      })),
    },
  };
});

import { sendVerificationOtpEmail, getOtpEmailHtml } from "./send-verification-otp";

describe("send-verification-otp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getOtpEmailHtml", () => {
    it("generates html containing the otp code", () => {
      const html = getOtpEmailHtml("654321");
      expect(html).toContain("654321");
      expect(html).toContain("ML &amp; AI Research Lab");
    });
  });

  describe("sendVerificationOtpEmail", () => {
    it("successfully sends otp email via EmailFactory provider", async () => {
      mockSendEmail.mockResolvedValueOnce({ data: { id: "msg_123" }, error: null });

      const result = await sendVerificationOtpEmail({
        email: "student@example.com",
        otp: "123456",
        type: "email-verification",
      });

      expect(mockSendEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: "student@example.com",
          subject: "Verify Your Email - ML & AI Research Lab",
        })
      );
      expect(result.data).toEqual({ id: "msg_123" });
    });

    it("throws error when email delivery fails", async () => {
      const mockError = new Error("Resend rate limit exceeded");
      mockSendEmail.mockResolvedValueOnce({ data: null, error: mockError });

      await expect(
        sendVerificationOtpEmail({
          email: "student@example.com",
          otp: "999999",
        })
      ).rejects.toThrow("Resend rate limit exceeded");
    });

    it("uses correct subject for different otp types", async () => {
      mockSendEmail.mockResolvedValue({ data: { id: "ok" }, error: null });

      await sendVerificationOtpEmail({ email: "a@b.com", otp: "111111", type: "sign-in" });
      expect(mockSendEmail).toHaveBeenLastCalledWith(
        expect.objectContaining({ subject: "Your Sign-In Verification Code" })
      );

      await sendVerificationOtpEmail({ email: "a@b.com", otp: "222222", type: "forget-password" });
      expect(mockSendEmail).toHaveBeenLastCalledWith(
        expect.objectContaining({ subject: "Reset Password Verification Code" })
      );

      await sendVerificationOtpEmail({ email: "a@b.com", otp: "333333", type: "change-email" });
      expect(mockSendEmail).toHaveBeenLastCalledWith(
        expect.objectContaining({ subject: "Change Email Verification Code" })
      );
    });
  });
});
