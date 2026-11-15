"use client";

import toast from "react-hot-toast";
import { ChevronDown, FileText, GitBranch, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { buildCitation, getInitials, getVenueCode, type Publication } from "@/lib/research";
import { useResearchFilterStore } from "@/stores/researchFilter.store";
import PaperCover from "./PaperCover";

const ACTION = "h-8 gap-1.5 rounded-lg px-3 text-xs active:scale-[0.97]";

export default function PaperEntry({ pub, anchorId }: { pub: Publication; anchorId?: string }) {
  const { topic, toggleTopic, expanded, toggleExpanded } = useResearchFilterStore();
  const isPublished = pub.status === "published";
  const isOpen = expanded.includes(pub._id);
  const date = pub.date ? new Date(pub.date) : null;
  const hasDate = Boolean(date && !Number.isNaN(date.getTime()));
  const venueCode = getVenueCode(pub.venue);
  const abstractId = `abstract-${pub._id}`;

  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(buildCitation(pub));
      toast.success("Citation copied");
    } catch {
      toast.error("Could not copy citation");
    }
  };

  return (
    <article
      id={anchorId}
      className="group grid scroll-mt-24 grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-4 rounded-xl border border-border bg-card p-4 transition-colors duration-200 hover:border-foreground/15 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-5 sm:p-5"
    >
      <PaperCover seed={`${pub._id}${pub.title}`} date={hasDate ? date : null} code={venueCode} isPublished={isPublished} />

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className={cn("gap-1.5", isPublished ? "border-success/30 bg-success/10 text-success" : "border-warning/30 bg-warning/10 text-warning")}
          >
            <span className={cn("size-1.5 rounded-full", isPublished ? "bg-success" : "animate-pulse bg-warning")} />
            {isPublished ? "Published" : "In progress"}
          </Badge>
          {pub.venue && <span className="min-w-0 truncate text-xs text-muted-foreground">{pub.venue}</span>}
        </div>

        <h3 className="text-pretty text-lg font-semibold leading-snug tracking-[-0.01em] text-foreground">
          {pub.paperUrl ? (
            <a href={pub.paperUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 transition-colors hover:text-primary hover:underline">
              {pub.title}
            </a>
          ) : (
            pub.title
          )}
        </h3>

        <div className="flex items-center gap-2.5">
          <div className="flex -space-x-1.5">
            {pub.authors.slice(0, 4).map((author) => (
              <Avatar key={author} title={author} className="size-7 border-2 border-card">
                <AvatarFallback className="bg-secondary text-[10px] font-semibold text-foreground">{getInitials(author)}</AvatarFallback>
              </Avatar>
            ))}
          </div>
          <p className="min-w-0 text-sm text-muted-foreground">{pub.authors.join(", ")}</p>
        </div>

        {pub.abstract && (
          <div className="space-y-1">
            <p id={abstractId} className={cn("max-w-[75ch] text-sm leading-relaxed text-foreground/70", !isOpen && "line-clamp-2")}>
              {pub.abstract}
            </p>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={abstractId}
              onClick={() => toggleExpanded(pub._id)}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              {isOpen ? "Show less" : "Read more"}
              <ChevronDown aria-hidden className={cn("size-3.5 transition-transform duration-200", isOpen && "rotate-180")} />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap gap-1.5">
            {pub.tags.map((tag) => (
              <Button
                key={tag}
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={topic === tag}
                onClick={() => toggleTopic(tag)}
                className={cn("h-6 rounded-full px-2.5 text-[11px]", topic === tag && "border-primary bg-primary/10 text-primary")}
              >
                {tag}
              </Button>
            ))}
          </div>
          <div className="ml-auto flex gap-1.5">
            {pub.paperUrl && (
              <Button asChild size="sm" className={ACTION}>
                <a href={pub.paperUrl} target="_blank" rel="noopener noreferrer" aria-label="Open paper">
                  <FileText aria-hidden className="size-3.5" />
                  Paper
                </a>
              </Button>
            )}
            {pub.codeUrl && (
              <Button asChild variant="outline" size="sm" className={ACTION}>
                <a href={pub.codeUrl} target="_blank" rel="noopener noreferrer" aria-label="Open code">
                  <GitBranch aria-hidden className="size-3.5" />
                  Code
                </a>
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={copyCitation} aria-label="Copy citation" className={ACTION}>
              <Quote aria-hidden className="size-3.5" />
              Cite
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
