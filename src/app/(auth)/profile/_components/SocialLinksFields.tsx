"use client";
import { BookOpenText, Briefcase, GitBranch, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SocialKey } from "@/lib/profileSchema";
import { useProfileForm } from "@/stores/profileForm.store";

const LINKS: { key: SocialKey; label: string; icon: LucideIcon; placeholder: string }[] = [
  { key: "github", label: "GitHub", icon: GitBranch, placeholder: "https://github.com/username" },
  { key: "linkedin", label: "LinkedIn", icon: Briefcase, placeholder: "https://linkedin.com/in/username" },
  { key: "googleScholar", label: "Google Scholar", icon: BookOpenText, placeholder: "https://scholar.google.com/citations?user=" },
];

type SocialLinksFieldsProps = {
  errors: Record<string, string>;
  disabled?: boolean;
};

export default function SocialLinksFields({ errors, disabled }: SocialLinksFieldsProps) {
  const links = useProfileForm((state) => state.values.socialLinks);
  const setSocial = useProfileForm((state) => state.setSocial);

  return (
    <div className="space-y-3">
      {LINKS.map((link) => {
        const error = errors[`socialLinks.${link.key}`];
        const id = `social-${link.key}`;
        return (
          <div key={link.key} className="space-y-1.5">
            <Label htmlFor={id} className="sr-only">
              {link.label}
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center border-r text-muted-foreground">
                <link.icon className="size-4" />
              </span>
              <Input
                id={id}
                name={link.key}
                type="url"
                inputMode="url"
                value={links[link.key]}
                onChange={(event) => setSocial(link.key, event.target.value)}
                disabled={disabled}
                placeholder={link.placeholder}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="h-10 pl-12"
              />
            </div>
            {error && (
              <p id={`${id}-error`} className="text-xs text-destructive">
                {error}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
