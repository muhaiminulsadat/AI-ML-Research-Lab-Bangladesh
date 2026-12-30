import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import PaperCover from "@/components/publications/PaperCover";
import { getVenueCode, type Publication } from "@/lib/research";
import { cn } from "@/lib/utils";

const MAX_TAGS = 4;
const STRETCHED_LINK =
  "outline-none transition-colors after:absolute after:inset-0 after:rounded-2xl group-hover:text-primary focus-visible:after:ring-3 focus-visible:after:ring-ring/50";

interface LatestPaperCardProps {
  pub: Publication;
  isLead?: boolean;
  className?: string;
}

export default function LatestPaperCard({ pub, isLead = false, className }: LatestPaperCardProps) {
  const date = pub.date ? new Date(pub.date) : null;
  const hasDate = Boolean(date && !Number.isNaN(date.getTime()));
  const Arrow = pub.paperUrl ? ArrowUpRight : ArrowRight;

  return (
    <article
      className={cn(
        "group relative grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 gap-y-4 rounded-2xl border border-border bg-card p-5 transition-colors duration-200 hover:border-foreground/20 sm:grid-rows-[auto_1fr] sm:gap-x-6 sm:gap-y-3 sm:p-6",
        isLead ? "sm:grid-cols-[10rem_minmax(0,1fr)] lg:gap-x-8 lg:p-8" : "sm:grid-cols-[6rem_minmax(0,1fr)]",
        className,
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

      <div className="flex min-w-0 items-start justify-between gap-4">
        <p className="text-[13px] leading-relaxed text-muted-foreground">{pub.venue}</p>
        <Arrow
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-colors duration-200 group-hover:text-primary"
        />
      </div>

      <div className="col-span-2 min-w-0 space-y-3 sm:col-span-1 sm:col-start-2">
        <h3
          className={cn(
            "text-pretty font-semibold leading-snug tracking-[-0.015em] text-foreground",
            isLead ? "text-xl sm:text-2xl lg:text-[1.75rem]" : "text-lg",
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
        <p className="text-sm leading-relaxed text-foreground/75">{pub.authors.join(", ")}</p>
        {isLead && pub.abstract && (
          <p className="line-clamp-3 max-w-[75ch] text-sm leading-relaxed text-muted-foreground">{pub.abstract}</p>
        )}
        {pub.tags.length > 0 && (
          <ul aria-label="Topics" className="flex flex-wrap gap-2 pt-1">
            {pub.tags.slice(0, MAX_TAGS).map((tag) => (
              <li key={tag} className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground">
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
