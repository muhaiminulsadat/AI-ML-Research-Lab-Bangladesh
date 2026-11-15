"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { updateProfile } from "@/actions/user.action";
import { authClient } from "@/lib/auth-client";
import { getProfileErrors } from "@/lib/profileSchema";
import type { ProfileUser } from "@/lib/profile";
import type { CoverPhoto } from "@/lib/unsplash";
import { selectIsDirty, useProfileForm } from "@/stores/profileForm.store";
import EditProfileHeader from "./EditProfileHeader";
import IdentityFields from "./IdentityFields";
import InterestsField from "./InterestsField";
import SocialLinksFields from "./SocialLinksFields";

type EditProfileModalProps = {
  open: boolean;
  onClose: () => void;
  user: ProfileUser;
  coverPhoto: CoverPhoto | null;
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 border-t py-5 first:border-t-0 first:pt-2">
      <h3 className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  );
}

export default function EditProfileModal({ open, onClose, user, coverPhoto }: EditProfileModalProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const init = useProfileForm((state) => state.init);
  const values = useProfileForm((state) => state.values);
  const initial = useProfileForm((state) => state.initial);
  const showErrors = useProfileForm((state) => state.showErrors);
  const revealErrors = useProfileForm((state) => state.revealErrors);
  const commitImage = useProfileForm((state) => state.commitImage);
  const isDirty = useProfileForm(selectIsDirty);
  const errors = showErrors ? getProfileErrors(values) : {};

  useEffect(() => {
    if (open) init(user);
  }, [open, user, init]);

  async function refreshSession() {
    await authClient.getSession({ fetchOptions: { cache: "no-store" } });
    router.refresh();
  }

  async function handleImageUploaded(url: string) {
    const res = await updateProfile({ ...initial, profileImage: url });
    if (!res.success) throw new Error(res.error || "Failed to save profile image");
    commitImage(url);
    toast.success("Photo updated");
    await refreshSession();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    revealErrors();
    const found = getProfileErrors(values);
    if (Object.keys(found).length) {
      const firstId = found.name ? "name" : found.bio ? "bio" : `social-${Object.keys(found)[0].split(".")[1]}`;
      document.getElementById(firstId)?.focus();
      return;
    }
    setSaving(true);
    try {
      const res = await updateProfile(values);
      if (!res.success) {
        toast.error(res.error || "Failed to update profile");
        return;
      }
      toast.success("Profile updated!");
      await refreshSession();
      onClose();
    } catch (error) {
      console.error("Profile update failed:", error);
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[92vh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-xl"
      >
        <EditProfileHeader userId={user.id} coverPhoto={coverPhoto} disabled={saving} onImageUploaded={handleImageUploaded} />

        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-4">
            <Section title="Identity">
              <IdentityFields errors={errors} disabled={saving} />
            </Section>
            <Section title="Research">
              <InterestsField disabled={saving} />
            </Section>
            <Section title="Links">
              <SocialLinksFields errors={errors} disabled={saving} />
            </Section>
          </div>

          <footer className="flex shrink-0 items-center gap-2 border-t bg-popover px-6 py-4">
            <span
              aria-live="polite"
              className="mr-auto flex items-center gap-1.5 text-xs text-muted-foreground transition-opacity data-[on=false]:opacity-0"
              data-on={isDirty}
            >
              <span className="size-1.5 rounded-full bg-warning" />
              Unsaved
            </span>
            <DialogClose asChild>
              <Button type="button" variant="ghost" className="h-10 rounded-full px-4" disabled={saving}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={saving || !isDirty}
              className="h-10 min-w-32 rounded-full px-5 transition-transform active:scale-[0.97]"
            >
              {saving && <Loader2 className="animate-spin" />}
              {saving ? "Saving" : "Save changes"}
            </Button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
