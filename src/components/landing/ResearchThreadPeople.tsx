"use client";

import type { Ref } from "react";
import type { ThreadPerson } from "@/lib/authorThreads";
import { cn } from "@/lib/utils";
import { isPersonLit, selectActiveThread, useResearchThreadsStore } from "@/stores/researchThreads.store";
import ThreadNode from "./ThreadNode";

interface ResearchThreadPeopleProps {
  ref: Ref<HTMLUListElement>;
  people: ThreadPerson[];
  hiddenCount: number;
}

export default function ResearchThreadPeople({ ref, people, hiddenCount }: ResearchThreadPeopleProps) {
  const active = useResearchThreadsStore(selectActiveThread);
  const { pinned, setHovered, togglePinned } = useResearchThreadsStore();

  return (
    <ul ref={ref} aria-label="Authors" className="col-start-3 flex flex-col justify-center lg:gap-1 lg:py-10">
      {people.map((person) => {
        const target = { kind: "person", id: person.name } as const;
        const isLit = isPersonLit(active, person);
        return (
          <li key={person.name}>
            <button
              type="button"
              aria-pressed={pinned?.kind === "person" && pinned.id === person.name}
              onClick={() => togglePinned(target)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(target)}
              onPointerLeave={() => setHovered(null)}
              className={cn(
                "flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md text-left text-sm font-medium leading-tight tracking-[-0.01em] outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-4 sm:pr-2 xl:text-base",
                active === null || isLit ? "text-foreground" : "text-muted-foreground/60",
              )}
            >
              <ThreadNode variant="person" isLit={isLit || (active === null && person.paperIds.length > 1)} data-thread-person={person.name} />
              {person.name}
            </button>
          </li>
        );
      })}
      {hiddenCount > 0 && (
        <li className="flex min-h-11 items-center pl-5 text-sm text-muted-foreground sm:pl-6">{hiddenCount} more</li>
      )}
    </ul>
  );
}
