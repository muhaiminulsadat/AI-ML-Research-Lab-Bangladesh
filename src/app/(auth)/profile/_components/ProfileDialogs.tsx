"use client";
import { useProfileDialogs } from "@/stores/profileDialogs.store";
import type { ProfileUser } from "@/lib/profile";
import EditProfileModal from "./EditProfileModal";
import ChangePasswordModal from "./ChangePasswordModal";

export default function ProfileDialogs({ user }: { user: ProfileUser }) {
  const active = useProfileDialogs((state) => state.active);
  const close = useProfileDialogs((state) => state.close);

  return (
    <>
      <EditProfileModal open={active === "edit"} onClose={close} user={user} />
      <ChangePasswordModal open={active === "password"} onClose={close} />
    </>
  );
}
