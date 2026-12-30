"use client";

import { ChevronDown } from "lucide-react";
import PaperCover from "@/components/publications/PaperCover";
import PublicationStatusBadge from "@/components/publications/PublicationStatusBadge";
import { Button } from "@/components/ui/button";
import { getVenueCode, type Publication } from "@/lib/research";
import { cn } from "@/lib/utils";
import { useResearchFilterStore } from "@/stores/researchFilter.store";
import PaperActions from "./PaperActions";
import PaperAuthors from "./PaperAuthors";

export default function PaperEntry({ pub, anchorId }: { pub: Publication; anchorId?: string }) {
  const { topic, toggleTopic, expanded, toggleExpanded } = useResearchFilterStore();
  const isOpen = expanded.includes(pub._id);
  const date = pub.date ? new Date(pub.date) : null;
  const hasDate = Boolean(date && !Number.isNaN(date.getTime()));
  const abstractId = `abstract-${pub._id}`;

  return (
    <article
      id={anchorId}
      className="group grid scroll-mt-24 grid-cols-[5.5rem_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-4 transition-colors duration-200 hover:border-foreground/15 sm:grid-cols-[8rem_minmax(0,1fr)] sm:grid-rows-[auto_1fr] sm:gap-x-6 sm:gap-y-3 sm:p-6 xl:grid-cols-[9rem_minmax(0,1fr)]"
    >
      <div className="sm:row-span-2">
        <PaperCover
          seed={`${pub._id}${pub.title}`}
          date={hasDate ? date : null}
          code={getVenueCode(pub.venue)}
          isPublished={pub.status === "published"}
        />
      </div>

      <div className="flex min-w-0 flex-col items-start justify-between gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-start sm:gap-x-3">
        <PublicationStatusBadge status={pub.status} />
        {pub.venue && <p className="min-w-0 text-pretty text-[13px] leading-normal text-muted-foreground">{pub.venue}</p>}
      </div>

      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
        <h3 className="text-pretty text-xl font-bold leading-snug tracking-tight text-foreground sm:text-[1.375rem]">
          {pub.paperUrl ? (
            <a
              href={pub.paperUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm underline-offset-4 outline-none transition-colors hover:text-primary hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {pub.title}
            </a>
          ) : (
            pub.title
          )}
        </h3>

        <div className="mt-3">
          <PaperAuthors authors={pub.authors} />
        </div>

        {pub.abstract && (
          <div className="mt-3">
            <p
              id={abstractId}
              className={cn("max-w-[70ch] text-pretty text-sm leading-relaxed text-foreground/70", !isOpen && "line-clamp-3 sm:line-clamp-2")}
            >
              {pub.abstract}
            </p>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={abstractId}
              onClick={() => toggleExpanded(pub._id)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-md text-[13px] font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-8"
            >
              {isOpen ? "Show less" : "Read more"}
              <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-200", isOpen && "rotate-180")} />
            </button>
          </div>
        )}

        <div className="mt-3 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-end sm:justify-between">
          {pub.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {pub.tags.map((tag) => (
                <Button
                  key={tag}
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-pressed={topic === tag}
                  onClick={() => toggleTopic(tag)}
                  className={cn("h-8 rounded-full px-3 text-xs sm:h-7 sm:px-2.5", topic === tag && "border-primary bg-primary/10 text-primary")}
                >
                  {tag}
                </Button>
              ))}
            </div>
          )}
          <PaperActions pub={pub} />
        </div>
      </div>
    </article>
  );
}
