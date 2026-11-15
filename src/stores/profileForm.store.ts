import { create } from "zustand";
import type { ProfileFormValues, SocialKey } from "@/lib/profileSchema";
import type { ProfileUser } from "@/lib/profile";

type TextField = "name" | "bio" | "university";

type ProfileFormState = {
  initial: ProfileFormValues;
  values: ProfileFormValues;
  tagDraft: string;
  showErrors: boolean;
  init: (user: ProfileUser) => void;
  setField: (field: TextField, value: string) => void;
  setSocial: (key: SocialKey, value: string) => void;
  setTagDraft: (value: string) => void;
  addTag: (tag: string) => boolean;
  removeTag: (tag: string) => void;
  removeLastTag: () => void;
  revealErrors: () => void;
  commitImage: (url: string) => void;
};

export function toFormValues(user?: Partial<ProfileUser> | null): ProfileFormValues {
  return {
    name: user?.name ?? "",
    bio: user?.bio ?? "",
    university: user?.university ?? "",
    profileImage: user?.profileImage ?? "",
    researchInterests: [...(user?.researchInterests ?? [])],
    socialLinks: {
      github: user?.socialLinks?.github ?? "",
      linkedin: user?.socialLinks?.linkedin ?? "",
      googleScholar: user?.socialLinks?.googleScholar ?? "",
    },
  };
}

export const selectIsDirty = (state: Pick<ProfileFormState, "initial" | "values">) =>
  JSON.stringify(state.initial) !== JSON.stringify(state.values);

export const useProfileForm = create<ProfileFormState>()((set, get) => ({
  initial: toFormValues(),
  values: toFormValues(),
  tagDraft: "",
  showErrors: false,
  init: (user) => set({ initial: toFormValues(user), values: toFormValues(user), tagDraft: "", showErrors: false }),
  setField: (field, value) => set((state) => ({ values: { ...state.values, [field]: value } })),
  setSocial: (key, value) =>
    set((state) => ({ values: { ...state.values, socialLinks: { ...state.values.socialLinks, [key]: value } } })),
  setTagDraft: (value) => set({ tagDraft: value }),
  addTag: (raw) => {
    const tag = raw.trim();
    const { researchInterests } = get().values;
    if (!tag || researchInterests.some((item) => item.toLowerCase() === tag.toLowerCase())) return false;
    set((state) => ({ values: { ...state.values, researchInterests: [...researchInterests, tag] }, tagDraft: "" }));
    return true;
  },
  removeTag: (tag) =>
    set((state) => ({
      values: { ...state.values, researchInterests: state.values.researchInterests.filter((item) => item !== tag) },
    })),
  removeLastTag: () =>
    set((state) => ({
      values: { ...state.values, researchInterests: state.values.researchInterests.slice(0, -1) },
    })),
  revealErrors: () => set({ showErrors: true }),
  commitImage: (url) =>
    set((state) => ({
      initial: { ...state.initial, profileImage: url },
      values: { ...state.values, profileImage: url },
    })),
}));
