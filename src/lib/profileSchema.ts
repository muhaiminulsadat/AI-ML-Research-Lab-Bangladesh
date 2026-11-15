import { z } from "zod";

export const BIO_MAX = 500;

export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  bio: z.string().max(BIO_MAX, `Bio must be less than ${BIO_MAX} characters.`).optional(),
  university: z.string().optional(),
  researchInterests: z.array(z.string()).optional(),
  socialLinks: z.record(z.string(), z.string().url("Invalid URL format.").or(z.literal(""))).optional(),
  profileImage: z.string().url("Invalid image URL.").or(z.literal("")).optional(),
});

export type SocialKey = "github" | "linkedin" | "googleScholar";

export type ProfileFormValues = {
  name: string;
  bio: string;
  university: string;
  profileImage: string;
  researchInterests: string[];
  socialLinks: Record<SocialKey, string>;
};

export function getProfileErrors(values: ProfileFormValues): Record<string, string> {
  const result = profileSchema.safeParse(values);
  if (result.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".");
    errors[key] ??= issue.message;
  }
  return errors;
}
