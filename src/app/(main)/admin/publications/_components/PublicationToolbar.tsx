"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import SegmentedControl from "@/components/ui/segmented-control";
import { STATUS_OPTIONS, type StatusFilter } from "@/lib/research";
import { usePublicationAdminStore } from "@/stores/publicationAdmin.store";

export default function PublicationToolbar({ counts }: { counts: Record<StatusFilter, number> }) {
  const { search, status, setSearch, setStatus } = usePublicationAdminStore();

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="relative md:w-80">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label="Search publications"
          placeholder="Search title, author, venue"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 bg-card pl-9 text-base sm:h-10 sm:text-sm"
        />
      </div>
      <SegmentedControl
        label="Status"
        options={STATUS_OPTIONS.map((option) => ({ ...option, count: counts[option.value] }))}
        value={status}
        onChange={setStatus}
      />
    </div>
  );
}
