"use client";

import { format } from "date-fns";
import type { ThreadPerson } from "@/lib/authorThreads";
import { getVenueCode, type Publication } from "@/lib/research";
import { cn } from "@/lib/utils";
import { isPaperLit, selectActiveThread, useResearchThreadsStore } from "@/stores/researchThreads.store";
import ThreadNode from "./ThreadNode";

function getShortLabel(pub: Publication) {
  return getVenueCode(pub.venue) ?? (pub.date ? format(new Date(pub.date), "MMM yyyy") : pub.title);
}

export default function ResearchThreadLabels({ papers, people }: { papers: Publication[]; people: ThreadPerson[] }) {
  const active = useResearchThreadsStore(selectActiveThread);
  const { pinned, togglePinned } = useResearchThreadsStore();

  return (
    <ul aria-label="Papers by author" className="col-start-1 flex max-w-32 flex-col justify-around lg:hidden">
      {papers.map((pub) => {
        const isLit = isPaperLit(active, pub._id, people);
        return (
          <li key={pub._id}>
            <button
              type="button"
              aria-pressed={pinned?.kind === "paper" && pinned.id === pub._id}
              onClick={() => togglePinned({ kind: "paper", id: pub._id })}
              className={cn(
                "flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md text-left text-sm sm:gap-3 font-semibold leading-tight tracking-[-0.01em] outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-base",
                active === null || isLit ? "text-foreground" : "text-muted-foreground/60",
              )}
            >
              <span className="line-clamp-2 min-w-0 flex-1">{getShortLabel(pub)}</span>
              <ThreadNode variant="paper" isLit={isLit} data-thread-paper={pub._id} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
