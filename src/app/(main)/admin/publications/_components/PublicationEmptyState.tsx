"use client";

import { BookOpen, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePublicationAdminStore } from "@/stores/publicationAdmin.store";

export default function PublicationEmptyState({ isFiltered }: { isFiltered: boolean }) {
  const { resetFilters, openCreate } = usePublicationAdminStore();
  const Icon = isFiltered ? SearchX : BookOpen;

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border px-6 py-16 text-center">
      <Icon aria-hidden className="size-7 text-muted-foreground" />
      <p className="text-base font-medium">{isFiltered ? "No matching papers" : "No publications yet"}</p>
      <Button
        variant="outline"
        onClick={isFiltered ? resetFilters : openCreate}
        className="h-11 cursor-pointer px-4 active:scale-[0.97] sm:h-9"
      >
        {isFiltered ? "Clear filters" : "Add first paper"}
      </Button>
    </div>
  );
}
