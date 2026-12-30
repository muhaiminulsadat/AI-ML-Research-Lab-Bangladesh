"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { useInView } from "framer-motion";
import { useThreadLines } from "@/hooks/useThreadLines";
import { limitPeople, type ThreadPerson } from "@/lib/authorThreads";
import type { Publication } from "@/lib/research";
import { cn } from "@/lib/utils";
import { isThreadLit, selectActiveThread, useResearchThreadsStore } from "@/stores/researchThreads.store";
import LatestPaperEntry from "./LatestPaperEntry";
import ResearchThreadLabels from "./ResearchThreadLabels";
import ResearchThreadPeople from "./ResearchThreadPeople";

const MAX_PEOPLE = 12;

export default function ResearchThreads({ papers, people }: { papers: Publication[]; people: ThreadPerson[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const peopleRef = useRef<HTMLUListElement>(null);
  const gradientId = useId();
  const { visible, hiddenCount } = useMemo(() => limitPeople(people, MAX_PEOPLE), [people]);
  const { width, height, startX, endX, lines } = useThreadLines(containerRef, visible);
  const isDrawn = useInView(peopleRef, { once: true, amount: 0.35 });
  const active = useResearchThreadsStore(selectActiveThread);
  const reset = useResearchThreadsStore((state) => state.reset);

  useEffect(() => reset, [reset]);

  return (
    <div
      ref={containerRef}
      className="relative grid grid-cols-[auto_minmax(3rem,1fr)_auto] gap-y-12 lg:grid-cols-[minmax(0,1fr)_7rem_auto] xl:grid-cols-[minmax(0,1fr)_9rem_auto]"
    >
      <svg
        aria-hidden
        width={width}
        height={height}
        className="pointer-events-none absolute inset-0 size-full"
        fill="none"
      >
        <defs>
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={startX} x2={endX} y1={0} y2={0}>
            <stop offset="0" stopColor="var(--primary)" />
            <stop offset="1" stopColor="var(--primary)" stopOpacity={0.45} />
          </linearGradient>
        </defs>
        {lines.map((line, i) => {
          const isLit = isThreadLit(active, line.paperId, line.name);
          return (
            <path
              key={line.key}
              d={line.path}
              pathLength={1}
              stroke={`url(#${gradientId})`}
              strokeWidth={isLit ? 2.25 : 1.5}
              strokeDasharray={1}
              strokeDashoffset={isDrawn ? 0 : 1}
              className={cn(
                "transition-[stroke-dashoffset,opacity,stroke-width] ease-[cubic-bezier(0.16,1,0.3,1)] [transition-duration:1100ms,250ms,250ms] motion-reduce:transition-[opacity]",
                active === null ? "opacity-80" : isLit ? "opacity-100" : "opacity-10",
              )}
              style={{ transitionDelay: `${Math.min(i * 55, 440)}ms, 0ms, 0ms` }}
            />
          );
        })}
      </svg>

      <ol className="col-span-3 divide-y divide-border border-t border-border lg:col-span-1">
        {papers.map((pub, i) => (
          <li key={pub._id}>
            <LatestPaperEntry pub={pub} people={people} isLead={i === 0} />
          </li>
        ))}
      </ol>

      <ResearchThreadLabels papers={papers} people={people} />
      <ResearchThreadPeople ref={peopleRef} people={visible} hiddenCount={hiddenCount} />
    </div>
  );
}
