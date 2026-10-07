import { APIError, createAuthMiddleware } from "better-auth/api";

export const SIGN_UP_EMAIL_PATH = "/sign-up/email";
export const EXISTING_USER_MESSAGE =
  "An account with this email already exists. Please sign in.";

type FindUserByEmail = (
  email: string
) => Promise<{ user: unknown } | null | undefined>;

export async function assertEmailNotRegistered(
  path: string | undefined,
  body: unknown,
  findUserByEmail: FindUserByEmail
) {
  if (path !== SIGN_UP_EMAIL_PATH) return;

  const email = (body as { email?: unknown } | undefined)?.email;
  if (typeof email !== "string" || !email.trim()) return;

  const existing = await findUserByEmail(email.trim().toLowerCase());
  if (existing?.user) {
    throw new APIError("UNPROCESSABLE_ENTITY", {
      message: EXISTING_USER_MESSAGE,
      code: "USER_ALREADY_EXISTS",
    });
  }
}

export const authBeforeHook = createAuthMiddleware(async (ctx) => {
  await assertEmailNotRegistered(ctx.path, ctx.body, (email) =>
    ctx.context.internalAdapter.findUserByEmail(email)
  );
});
