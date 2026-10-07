import { EmailFactory } from "./EmailFactory.js";

interface SendOtpOptions {
  email: string;
  otp: string;
  type?: string;
}

export function getOtpEmailHtml(otp: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #090A0F; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding: 40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 480px; background: #0e111a; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 32px 28px; text-align: left;">
          <tr>
            <td style="padding-bottom: 20px;">
              <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">
                ML &amp; AI Research Lab
              </h1>
              <p style="margin: 4px 0 0; font-size: 13px; color: #94a3b8;">
                Account Verification
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding-bottom: 24px;">
              <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
                Please use the one-time verification code below to verify your email address. This code is valid for 5 minutes.
              </p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom: 24px;">
              <div style="background: #090A0F; border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 8px; padding: 18px 24px; display: inline-block;">
                <span style="font-family: 'JetBrains Mono', Monaco, Consolas, monospace; font-size: 32px; font-weight: 700; letter-spacing: 10px; color: #60a5fa; display: block; margin-left: 10px;">
                  ${otp}
                </span>
              </div>
            </td>
          </tr>
          <tr>
            <td style="border-top: 1px solid rgba(255, 255, 255, 0.06); padding-top: 16px;">
              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #64748b;">
                If you did not request this verification code, please ignore this email. Do not share this code with anyone.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendVerificationOtpEmail({ email, otp, type = "email-verification" }: SendOtpOptions) {
  const provider = EmailFactory.getInstance();
  const subject =
    type === "sign-in"
      ? "Your Sign-In Verification Code"
      : type === "forget-password"
      ? "Reset Password Verification Code"
      : "Verify Your Email - ML & AI Research Lab";

  const html = getOtpEmailHtml(otp);

  if (process.env.NODE_ENV !== "production") {
    console.log(`[Better Auth OTP] To: ${email} | OTP: ${otp} | Type: ${type}`);
  }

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
