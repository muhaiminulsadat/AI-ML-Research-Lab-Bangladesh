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
    <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
      {topics.length > 0 && (
        <nav aria-label="Topics" className="space-y-1.5">
          <div className="flex h-6 items-center justify-between px-2">
            <h2 className={HEADING}>Topics</h2>
            {hasFilters && (
              <Button type="button" variant="ghost" size="sm" onClick={reset} className="-mr-2 h-6 gap-1 px-2 text-xs text-muted-foreground">
                <X aria-hidden className="size-3" />
                Clear
              </Button>
            )}
          </div>
          <ul className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:overflow-visible">
            {topics.map(({ tag, count }) => (
              <li key={tag} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={topic === tag}
                  onClick={() => toggleTopic(tag)}
                  className={cn(
                    ROW,
                    "max-lg:rounded-full max-lg:border max-lg:border-border",
                    topic === tag ? "bg-primary/10 text-primary max-lg:border-primary/40" : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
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
        <nav aria-label="Years" className="hidden space-y-1.5 lg:block">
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
