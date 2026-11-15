"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { BIO_MAX } from "@/lib/profileSchema";
import { useProfileForm } from "@/stores/profileForm.store";

type IdentityFieldsProps = {
  errors: Record<string, string>;
  disabled?: boolean;
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-xs text-destructive">
      {message}
    </p>
  );
}

export default function IdentityFields({ errors, disabled }: IdentityFieldsProps) {
  const values = useProfileForm((state) => state.values);
  const setField = useProfileForm((state) => state.setField);
  const remaining = BIO_MAX - values.bio.length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
            disabled={disabled}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="h-10"
          />
          <FieldError id="name-error" message={errors.name} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="university">University</Label>
          <Input
            id="university"
            name="university"
            value={values.university}
            onChange={(event) => setField("university", event.target.value)}
            disabled={disabled}
            autoComplete="organization"
            className="h-10"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="bio">Bio</Label>
          <span
            aria-live="polite"
            className={cn(
              "text-xs tabular-nums text-muted-foreground transition-colors",
              remaining < 50 && "text-warning",
              remaining < 0 && "text-destructive",
            )}
          >
            {remaining}
          </span>
        </div>
        <Textarea
          id="bio"
          name="bio"
          rows={4}
          value={values.bio}
          onChange={(event) => setField("bio", event.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.bio)}
          aria-describedby={errors.bio ? "bio-error" : undefined}
          className="min-h-24 resize-none leading-relaxed"
        />
        <FieldError id="bio-error" message={errors.bio} />
      </div>
    </div>
  );
}
