"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useResearchFilterStore } from "@/stores/researchFilter.store";

interface ResearchIndexProps {
  topics: { tag: string; count: number }[];
  years: { year: string; count: number }[];
}

const HEADING = "text-xs font-medium text-muted-foreground";
const ROW = "flex w-full items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left text-[13px] transition-colors duration-150";

export default function ResearchIndex({ topics, years }: ResearchIndexProps) {
  const { search, status, topic, toggleTopic, reset } = useResearchFilterStore();
  const hasFilters = Boolean(search || topic || status !== "all");

  return (
    <aside className="min-w-0 space-y-6 xl:sticky xl:top-24 xl:self-start">
      {topics.length > 0 && (
        <nav aria-label="Topics" className="space-y-2">
          <div className="flex h-8 items-center justify-between xl:h-6 xl:px-2">
            <h2 className={HEADING}>Topics</h2>
            {hasFilters && (
              <Button type="button" variant="ghost" size="sm" onClick={reset} className="-mr-2 h-8 gap-1 px-2 text-xs xl:h-6 text-muted-foreground">
                <X aria-hidden className="size-3" />
                Clear
              </Button>
            )}
          </div>
          <ul className="-mx-4 -my-1 flex gap-2 overflow-x-auto py-1 pl-4 pr-10 [mask-image:linear-gradient(to_right,black_calc(100%-2.5rem),transparent)] [scrollbar-width:none] xl:mx-0 xl:flex-col xl:gap-1 xl:overflow-visible xl:px-0 xl:[mask-image:none]">
            {topics.map(({ tag, count }) => (
              <li key={tag} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={topic === tag}
                  onClick={() => toggleTopic(tag)}
                  className={cn(
                    ROW,
                    "cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-xl:h-10 max-xl:rounded-full max-xl:border max-xl:border-border max-xl:px-4",
                    topic === tag ? "bg-primary/10 text-primary max-xl:border-primary/40" : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <span className="truncate">{tag}</span>
                  <span className="text-[11px] tabular-nums text-muted-foreground">{count}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {years.length > 1 && (
        <nav aria-label="Years" className="hidden space-y-1.5 xl:block">
          <h2 className={cn(HEADING, "px-2")}>Years</h2>
          <ul>
            {years.map(({ year, count }) => (
              <li key={year}>
                <a href={`#year-${year}`} className={cn(ROW, "text-foreground/80 hover:bg-muted/60 hover:text-foreground")}>
                  <span className="tabular-nums">{year}</span>
                  <span className="text-[11px] tabular-nums text-muted-foreground">{count}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </aside>
  );
}
