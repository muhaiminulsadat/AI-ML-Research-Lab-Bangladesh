"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  filterPublications,
  getResearchStats,
  getTopics,
  groupByYear,
  type Publication,
  type StatusFilter,
} from "@/lib/research";
import { useResearchFilterStore } from "@/stores/researchFilter.store";
import ResearchHeader from "./ResearchHeader";
import ResearchIndex from "./ResearchIndex";
import PaperEntry from "./PaperEntry";

export default function ResearchView({ publications }: { publications: Publication[] }) {
  const { search, status, topic, reset } = useResearchFilterStore();

  const stats = useMemo(() => getResearchStats(publications), [publications]);
  const topics = useMemo(() => getTopics(publications), [publications]);
  const years = useMemo(
    () => groupByYear(publications).map((g) => ({ year: g.year, count: g.items.length })),
    [publications],
  );

  const statusCounts = useMemo(() => {
    const base = filterPublications(publications, { search, status: "all", topic });
    return {
      all: base.length,
      published: base.filter((p) => p.status === "published").length,
      ongoing: base.filter((p) => p.status === "ongoing").length,
    } satisfies Record<StatusFilter, number>;
  }, [publications, search, topic]);

  const hasIndex = topics.length > 0 || years.length > 1;

  const visibleGroups = useMemo(
    () => groupByYear(filterPublications(publications, { search, status, topic })),
    [publications, search, status, topic],
  );

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 lg:px-8">
      <ResearchHeader stats={stats} statusCounts={statusCounts} />

      <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-6", hasIndex && "xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-10")}>
        {hasIndex && <ResearchIndex topics={topics} years={years} />}

        {visibleGroups.length === 0 ? (
          <div className="flex flex-col items-start gap-3 py-10">
            <p className="text-sm text-muted-foreground">{publications.length > 0 ? "No papers match." : "No papers yet."}</p>
            {publications.length > 0 && (
              <Button type="button" variant="outline" size="sm" onClick={reset} className="active:scale-[0.97]">
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <div className="min-w-0 space-y-6">
            {visibleGroups.map((group) => (
              <section key={group.year} id={`year-${group.year}`} aria-label={group.year} className="scroll-mt-24">
                {visibleGroups.length > 1 && (
                  <h2 className="mb-3 flex items-baseline justify-between text-sm font-semibold text-foreground">
                    <span className="tabular-nums">{group.year}</span>
                    <span className="text-xs font-normal tabular-nums text-muted-foreground">
                      {group.items.length} {group.items.length === 1 ? "paper" : "papers"}
                    </span>
                  </h2>
                )}
                <div className="space-y-4">
                  {group.items.map((pub) => (
                    <PaperEntry key={pub._id} pub={pub} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
