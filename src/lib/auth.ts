import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { nextCookies } from "better-auth/next-js";
import connectDB from "@/lib/db";
import { admin, emailOTP } from "better-auth/plugins";
import { sendVerificationOtpEmail } from "@/lib/email/send-verification-otp";
import { buildTrustedOrigins } from "@/lib/trusted-origins";
import { authBeforeHook } from "@/lib/auth-hooks";
import {
  ac,
  memberRole,
  advisorRole,
  core_panelRole,
  adminRole,
} from "@/lib/permissions";

const mongooseInstance = await connectDB();
const client = mongooseInstance.connection.getClient();
const db = client.db();

const trustedOrigins = buildTrustedOrigins(process.env);

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || process.env.BETTER_AUTH_URL,
  database: mongodbAdapter(db, {
    client,
  }),
  trustedOrigins,
  hooks: {
    before: authBeforeHook,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      prompt: "select_account",
    },
  },
  user: {
    deleteUser: {
      enabled: true,
    },
    additionalFields: {
      university: {
        type: "string",
        required: false,
        input: true,
      },
      department: {
        type: "string",
        required: false,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
      },
      researchInterests: {
        type: "string[]",
        required: false,
        defaultValue: [],
        input: true,
      },
      socialLinks: {
        type: "string",
        required: false,
        input: true,
      },
      profileImage: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60,
    },
  },
  rateLimit: {
    enabled: true,
    window: 10,
    max: 100,
    customRules: {
      "/api/auth/sign-in/email": {
        window: 60,
        max: 5,
      },
      "/api/auth/sign-up/email": {
        window: 60,
        max: 5,
      },
      "/api/auth/sign-in/social": {
        window: 60,
        max: 10,
      },
      "/api/auth/change-password": {
        window: 60,
        max: 5,
      },
      "/api/auth/email-otp/verify-email": {
        window: 60,
        max: 5,
      },
      "/api/auth/email-otp/send-verification-otp": {
        window: 60,
        max: 3,
      },
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
  },
  advanced: {
    disableCSRFCheck: false,
    useSecureCookies: process.env.NODE_ENV === "production",
    defaultCookieAttributes: {
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
    },
    ipAddress: {
      ipAddressHeaders: ["x-forwarded-for", "x-real-ip"],
      disableIpTracking: false,
    },
  },
  plugins: [
    nextCookies(),
    admin({
      defaultRole: "member",
      adminRoles: ["admin"],
      ac,
      roles: {
        member: memberRole,
        advisor: advisorRole,
        core_panel: core_panelRole,
        admin: adminRole,
      },
    }),
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        await sendVerificationOtpEmail({ email, otp, type });
      },
      sendVerificationOnSignUp: true,
      otpLength: 6,
      expiresIn: 300,
    }),
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    requireEmailVerification: true,
  },
});

export type Session = typeof auth.$Infer.Session;

export async function getCurrentUser() {
  const result = await auth.api.getSession({
    headers: await headers(),
  });

  return { user: result?.user ?? null };
}

export async function signOut() {
  const result = await auth.api.signOut({
    headers: await headers(),
  });

  if (result.success) {
    redirect("/login");
  } else {
    throw new Error("Sign out failed");
  }
}
