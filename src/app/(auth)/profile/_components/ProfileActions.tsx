"use client";
import { KeyRound, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfileDialogs } from "@/stores/profileDialogs.store";

export default function ProfileActions() {
  const open = useProfileDialogs((state) => state.open);

  return (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <Button
        variant="outline"
        className="h-11 flex-1 rounded-full px-5 transition-transform active:scale-[0.97] sm:flex-none"
        onClick={() => open("password")}
      >
        <KeyRound />
        Password
      </Button>
      <Button
        className="h-11 flex-1 rounded-full px-6 transition-transform active:scale-[0.97] sm:flex-none"
        onClick={() => open("edit")}
      >
        <Pencil />
        Edit Profile
      </Button>
    </div>
  );
}
