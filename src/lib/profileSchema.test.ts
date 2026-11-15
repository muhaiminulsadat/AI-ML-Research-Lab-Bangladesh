import { describe, expect, it } from "vitest";
import { BIO_MAX, getProfileErrors, type ProfileFormValues } from "./profileSchema";

const valid: ProfileFormValues = {
  name: "Ada",
  bio: "",
  university: "",
  profileImage: "",
  researchInterests: [],
  socialLinks: { github: "", linkedin: "", googleScholar: "" },
};

describe("getProfileErrors", () => {
  it("returns no errors for valid values with empty links", () => {
    expect(getProfileErrors(valid)).toEqual({});
  });

  it("flags a short name", () => {
    expect(getProfileErrors({ ...valid, name: "A" })).toEqual({ name: "Name must be at least 2 characters." });
  });

  it("allows a bio at the limit and flags one over it", () => {
    expect(getProfileErrors({ ...valid, bio: "x".repeat(BIO_MAX) })).toEqual({});
    expect(getProfileErrors({ ...valid, bio: "x".repeat(BIO_MAX + 1) }).bio).toMatch(/less than 500/);
  });

  it("keys link errors by their path", () => {
    const errors = getProfileErrors({ ...valid, socialLinks: { ...valid.socialLinks, github: "not a url" } });
    expect(errors).toEqual({ "socialLinks.github": "Invalid URL format." });
  });
});
