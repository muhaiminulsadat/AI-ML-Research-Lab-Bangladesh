"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/research";
import { cn } from "@/lib/utils";
import { useResearchFilterStore } from "@/stores/researchFilter.store";

export default function PaperAuthors({ authors }: { authors: string[] }) {
  const { search, setSearch } = useResearchFilterStore();

  return (
    <ul aria-label="Authors" className="flex flex-wrap gap-x-3 sm:gap-x-4 sm:gap-y-1">
      {authors.map((author) => {
        const isActive = search === author;
        return (
          <li key={author} className="min-w-0">
            <button
              type="button"
              aria-pressed={isActive}
              onClick={() => setSearch(isActive ? "" : author)}
              className={cn(
                "flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md text-left text-[13px] sm:gap-2 sm:text-sm outline-none transition-colors duration-150 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-8",
                isActive ? "text-primary" : "text-foreground/80",
              )}
            >
              <Avatar aria-hidden className="size-5 sm:size-6">
                <AvatarFallback
                  className={cn("text-[8px] font-semibold sm:text-[9px]", isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}
                >
                  {getInitials(author)}
                </AvatarFallback>
              </Avatar>
              {author}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
