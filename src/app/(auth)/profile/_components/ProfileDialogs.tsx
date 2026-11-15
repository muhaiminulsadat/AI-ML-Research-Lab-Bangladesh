"use client";
import { useProfileDialogs } from "@/stores/profileDialogs.store";
import type { ProfileUser } from "@/lib/profile";
import type { CoverPhoto } from "@/lib/unsplash";
import EditProfileModal from "./EditProfileModal";
import ChangePasswordModal from "./ChangePasswordModal";

export default function ProfileDialogs({ user, coverPhoto }: { user: ProfileUser; coverPhoto: CoverPhoto | null }) {
  const active = useProfileDialogs((state) => state.active);
  const close = useProfileDialogs((state) => state.close);

  return (
    <>
      <EditProfileModal open={active === "edit"} onClose={close} user={user} coverPhoto={coverPhoto} />
      <ChangePasswordModal open={active === "password"} onClose={close} />
    </>
  );
}
