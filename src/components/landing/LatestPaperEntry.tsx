"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import PaperCover from "@/components/publications/PaperCover";
import type { ThreadPerson } from "@/lib/authorThreads";
import { getVenueCode, type Publication } from "@/lib/research";
import { cn } from "@/lib/utils";
import { isPaperLit, selectActiveThread, useResearchThreadsStore } from "@/stores/researchThreads.store";
import ThreadNode from "./ThreadNode";

const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50";

interface LatestPaperEntryProps {
  pub: Publication;
  people: ThreadPerson[];
  isLead: boolean;
}

export default function LatestPaperEntry({ pub, people, isLead }: LatestPaperEntryProps) {
  const active = useResearchThreadsStore(selectActiveThread);
  const setHovered = useResearchThreadsStore((state) => state.setHovered);
  const isLit = isPaperLit(active, pub._id, people);
  const date = pub.date ? new Date(pub.date) : null;
  const hasDate = Boolean(date && !Number.isNaN(date.getTime()));
  const Arrow = pub.paperUrl ? ArrowUpRight : ArrowRight;

  return (
    <article
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered({ kind: "paper", id: pub._id })}
      onPointerLeave={() => setHovered(null)}
      className={cn(
        "group relative grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-5 gap-y-4 py-8 transition-opacity duration-200 sm:grid-cols-[9rem_minmax(0,1fr)] sm:grid-rows-[auto_1fr] sm:gap-x-8 sm:gap-y-3 lg:pr-10",
        active !== null && !isLit && "lg:opacity-45",
      )}
    >
      <div className="sm:row-span-2">
        <PaperCover
          seed={`${pub._id}${pub.title}`}
          date={hasDate ? date : null}
          code={getVenueCode(pub.venue)}
          isPublished={pub.status === "published"}
        />
      </div>

      <p className="self-end text-pretty text-sm leading-relaxed text-muted-foreground sm:self-start">{pub.venue}</p>

      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
        <h3
          className={cn(
            "text-pretty font-bold leading-snug tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary",
            isLead
              ? "text-xl sm:text-2xl"
              : "text-lg sm:text-xl",
          )}
        >
          {pub.paperUrl ? (
            <a href={pub.paperUrl} target="_blank" rel="noopener noreferrer" className={STRETCHED_LINK}>
              {pub.title}
            </a>
          ) : (
            <Link href="/research" className={STRETCHED_LINK}>
              {pub.title}
            </Link>
          )}
        </h3>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-foreground/75 lg:sr-only">{pub.authors.join(", ")}</p>
        {isLead && pub.abstract && (
          <p className="mt-4 hidden max-w-[65ch] text-sm leading-relaxed text-muted-foreground sm:line-clamp-2">{pub.abstract}</p>
        )}
        <p aria-hidden className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
          {pub.paperUrl ? "Read paper" : "View in research"}
          <Arrow className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transform-none" />
        </p>
      </div>

      <ThreadNode
        variant="paper"
        isLit={isLit}
        data-thread-paper={pub._id}
        className="absolute right-0 top-1/2 -translate-y-1/2 max-lg:hidden"
      />
    </article>
  );
}
