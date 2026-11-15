import { create } from "zustand";

export type ProfileDialog = "edit" | "password";

type ProfileDialogsState = {
  active: ProfileDialog | null;
  open: (dialog: ProfileDialog) => void;
  close: () => void;
};

export const useProfileDialogs = create<ProfileDialogsState>()((set) => ({
  active: null,
  open: (dialog) => set({ active: dialog }),
  close: () => set({ active: null }),
}));
