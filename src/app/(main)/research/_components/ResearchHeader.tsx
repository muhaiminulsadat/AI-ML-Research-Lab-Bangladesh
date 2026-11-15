"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { StatusFilter } from "@/lib/research";
import { useResearchFilterStore } from "@/stores/researchFilter.store";

interface ResearchHeaderProps {
  stats: { published: number; ongoing: number; authors: number };
  statusCounts: Record<StatusFilter, number>;
}

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "ongoing", label: "In progress" },
];

export default function ResearchHeader({ stats, statusCounts }: ResearchHeaderProps) {
  const { search, status, setSearch, setStatus } = useResearchFilterStore();

  return (
    <header className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">Research</h1>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-success" />
            <span className="font-medium tabular-nums text-foreground">{stats.published}</span> published
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-warning" />
            <span className="font-medium tabular-nums text-foreground">{stats.ongoing}</span> in progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="font-medium tabular-nums text-foreground">{stats.authors}</span> authors
          </span>
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative sm:w-72">
          <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search papers"
            placeholder="Search papers, authors, venues"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 bg-card pl-9"
          />
        </div>
        <div role="radiogroup" aria-label="Status" className="grid grid-cols-3 rounded-lg border border-border bg-card p-0.5">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={status === option.value}
              onClick={() => setStatus(option.value)}
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97]",
                status === option.value ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
              <span className="text-[11px] tabular-nums text-muted-foreground">{statusCounts[option.value]}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
