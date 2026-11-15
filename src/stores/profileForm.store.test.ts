import { beforeEach, describe, expect, it } from "vitest";
import type { ProfileUser } from "@/lib/profile";
import { selectIsDirty, toFormValues, useProfileForm } from "./profileForm.store";

const user: ProfileUser = {
  id: "u1",
  name: "Ada",
  email: "ada@lab.dev",
  university: "BUET",
  bio: "Hi",
  researchInterests: ["ML"],
  socialLinks: { github: "https://github.com/ada" },
};

const state = () => useProfileForm.getState();

describe("profileForm store", () => {
  beforeEach(() => state().init(user));

  it("maps a user to form values with empty defaults", () => {
    expect(toFormValues(user).socialLinks).toEqual({ github: "https://github.com/ada", linkedin: "", googleScholar: "" });
    expect(toFormValues(null)).toMatchObject({ name: "", researchInterests: [] });
  });

  it("starts clean and becomes dirty on edit", () => {
    expect(selectIsDirty(state())).toBe(false);
    state().setField("name", "Ada Lovelace");
    expect(state().values.name).toBe("Ada Lovelace");
    expect(selectIsDirty(state())).toBe(true);
  });

  it("updates one social link without touching others", () => {
    state().setSocial("linkedin", "https://linkedin.com/in/ada");
    expect(state().values.socialLinks).toEqual({
      github: "https://github.com/ada",
      linkedin: "https://linkedin.com/in/ada",
      googleScholar: "",
    });
  });

  it("adds trimmed tags, clears the draft and rejects blanks and case-insensitive duplicates", () => {
    state().setTagDraft("  NLP ");
    expect(state().addTag("  NLP ")).toBe(true);
    expect(state().values.researchInterests).toEqual(["ML", "NLP"]);
    expect(state().tagDraft).toBe("");
    expect(state().addTag("ml")).toBe(false);
    expect(state().addTag("   ")).toBe(false);
    expect(state().values.researchInterests).toEqual(["ML", "NLP"]);
  });

  it("removes a tag by name and the last tag, safely on empty", () => {
    state().addTag("CV");
    state().removeTag("ML");
    expect(state().values.researchInterests).toEqual(["CV"]);
    state().removeLastTag();
    state().removeLastTag();
    expect(state().values.researchInterests).toEqual([]);
  });

  it("commits an uploaded image to both initial and values so it is not dirty", () => {
    state().commitImage("https://ik.io/a.png");
    expect(state().values.profileImage).toBe("https://ik.io/a.png");
    expect(selectIsDirty(state())).toBe(false);
  });

  it("re-init discards edits and hides errors", () => {
    state().setField("bio", "changed");
    state().revealErrors();
    state().init(user);
    expect(state().values.bio).toBe("Hi");
    expect(state().showErrors).toBe(false);
  });
});
