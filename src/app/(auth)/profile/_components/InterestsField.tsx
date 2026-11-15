"use client";
import type { KeyboardEvent } from "react";
import { CornerDownLeft, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProfileForm } from "@/stores/profileForm.store";

export default function InterestsField({ disabled }: { disabled?: boolean }) {
  const tags = useProfileForm((state) => state.values.researchInterests);
  const draft = useProfileForm((state) => state.tagDraft);
  const setDraft = useProfileForm((state) => state.setTagDraft);
  const addTag = useProfileForm((state) => state.addTag);
  const removeTag = useProfileForm((state) => state.removeTag);
  const removeLastTag = useProfileForm((state) => state.removeLastTag);

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(draft);
    } else if (event.key === "Backspace" && !draft && tags.length) {
      removeLastTag();
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="interest-input">Interests</Label>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-input bg-transparent p-1.5 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
        {tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="h-7 gap-1 rounded-full pr-1 pl-2.5 text-xs font-normal">
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              disabled={disabled}
              aria-label={`Remove ${tag}`}
              className="flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
        <div className="relative min-w-32 flex-1">
          <Input
            id="interest-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => addTag(draft)}
            disabled={disabled}
            placeholder={tags.length ? "Add more" : "Add an interest"}
            className="h-7 border-0 bg-transparent px-1.5 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          {draft.trim() && (
            <CornerDownLeft className="pointer-events-none absolute top-1/2 right-1.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          )}
        </div>
      </div>
    </div>
  );
}
