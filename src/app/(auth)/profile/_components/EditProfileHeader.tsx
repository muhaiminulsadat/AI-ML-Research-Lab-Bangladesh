"use client";
import Image from "next/image";
import { Building2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { CoverPhoto } from "@/lib/unsplash";
import { useProfileForm } from "@/stores/profileForm.store";
import AvatarUploader from "./AvatarUploader";

type EditProfileHeaderProps = {
  userId: string;
  coverPhoto: CoverPhoto | null;
  disabled?: boolean;
  onImageUploaded: (url: string) => Promise<void>;
};

export default function EditProfileHeader({ userId, coverPhoto, disabled, onImageUploaded }: EditProfileHeaderProps) {
  const name = useProfileForm((state) => state.values.name);
  const university = useProfileForm((state) => state.values.university);
  const profileImage = useProfileForm((state) => state.values.profileImage);

  return (
    <header className="relative shrink-0">
      <div
        className="relative h-28 overflow-hidden bg-muted sm:h-32"
        style={coverPhoto?.color ? { backgroundColor: coverPhoto.color } : undefined}
      >
        {coverPhoto && <Image src={coverPhoto.url} alt="" fill sizes="576px" className="object-cover" />}
        <div className="absolute inset-0 bg-linear-to-t from-popover via-popover/50 to-transparent" />
        <DialogClose asChild>
          <Button
            type="button"
            size="icon-sm"
            variant="secondary"
            aria-label="Close"
            className="absolute top-3 right-3 rounded-full bg-background shadow-sm transition-transform active:scale-[0.97]"
          >
            <X />
          </Button>
        </DialogClose>
      </div>

      <div className="relative -mt-14 flex items-end gap-4 px-6">
        <AvatarUploader
          imageUrl={profileImage}
          name={name}
          folder="ML-AI-Research-Lab/profiles"
          fileName={`profile-${userId}`}
          disabled={disabled}
          onUploaded={onImageUploaded}
        />
        <div className="min-w-0 flex-1 pb-2">
          <DialogTitle className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
            Edit profile
          </DialogTitle>
          <p className="truncate text-xl font-semibold tracking-tight">{name.trim() || "Your name"}</p>
          <DialogDescription className="flex min-w-0 items-center gap-1.5 text-sm">
            {university.trim() && <Building2 className="size-3.5 shrink-0" />}
            <span className="truncate">{university.trim() || "Add your university"}</span>
          </DialogDescription>
        </div>
      </div>
    </header>
  );
}
