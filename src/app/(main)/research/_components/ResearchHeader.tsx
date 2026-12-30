"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SegmentedControl from "@/components/ui/segmented-control";
import { STATUS_OPTIONS, type StatusFilter } from "@/lib/research";
import { useResearchFilterStore } from "@/stores/researchFilter.store";

interface ResearchHeaderProps {
  stats: { published: number; ongoing: number; authors: number };
  statusCounts: Record<StatusFilter, number>;
}

export default function ResearchHeader({ stats, statusCounts }: ResearchHeaderProps) {
  const { search, status, setSearch, setStatus } = useResearchFilterStore();

  return (
    <header className="flex flex-col gap-5 border-b border-border pb-6 xl:flex-row xl:items-end xl:justify-between">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold leading-none tracking-tighter text-foreground sm:text-4xl">Research</h1>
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
        <div className="relative sm:flex-1 xl:w-80 xl:flex-none">
          <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search papers"
            placeholder="Search papers, authors, venues"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 bg-card pl-9 pr-11 [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="absolute right-1 top-1/2 size-9 -translate-y-1/2 text-muted-foreground"
            >
              <X aria-hidden className="size-4" />
            </Button>
          )}
        </div>
        <SegmentedControl
          label="Status"
          options={STATUS_OPTIONS.map((option) => ({ ...option, count: statusCounts[option.value] }))}
          value={status}
          onChange={setStatus}
          className="shrink-0"
        />
      </div>
    </header>
  );
}
