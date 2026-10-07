import { EmailFactory } from "./EmailFactory.js";
import { getOtpEmailHtml } from "./templates/otp-email";

export { getOtpEmailHtml };

export type OtpType =
  | "email-verification"
  | "sign-in"
  | "forget-password"
  | "change-email";

export interface SendOtpOptions {
  email: string;
  otp: string;
  type?: OtpType;
}

const OTP_SUBJECTS: Record<OtpType, string> = {
  "sign-in": "Your Sign-In Verification Code",
  "forget-password": "Reset Password Verification Code",
  "change-email": "Change Email Verification Code",
  "email-verification": "Verify Your Email - ML & AI Research Lab",
};

export async function sendVerificationOtpEmail({
  email,
  otp,
  type = "email-verification",
}: SendOtpOptions) {
  const provider = EmailFactory.getInstance();
  const subject = OTP_SUBJECTS[type] || OTP_SUBJECTS["email-verification"];

  const html = getOtpEmailHtml(otp);

  const { data, error } = await provider.sendEmail({
    to: email,
    subject,
    html,
    from: process.env.EMAIL_FROM || "onboarding@resend.dev",
  });

  if (error) {
    console.error("[OTP Delivery Error]:", error);
    throw new Error(error.message || "Failed to deliver verification email");
  }

  return { data };
}
