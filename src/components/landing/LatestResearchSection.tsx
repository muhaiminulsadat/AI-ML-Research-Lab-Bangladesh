import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublications } from "@/actions/publication.action";
import { Button } from "@/components/ui/button";
import type { Publication } from "@/lib/research";
import { cn } from "@/lib/utils";
import LatestPaperCard from "./LatestPaperCard";

const MAX_PAPERS = 3;

export default async function LatestResearchSection() {
  const result = await getPublications(false, "published");
  const papers: Publication[] = result.success ? result.data.slice(0, MAX_PAPERS) : [];
  if (papers.length === 0) return null;

  const [lead, ...rest] = papers;

  return (
    <section aria-labelledby="latest-research-heading" className="space-y-8 sm:space-y-10">
      <div className="space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary/70">{"// Published Papers"}</p>
        <h2
          id="latest-research-heading"
          className="text-3xl font-bold leading-none tracking-tighter text-foreground sm:text-4xl"
        >
          Latest research
        </h2>
      </div>

      <div className={cn("grid gap-4", rest.length > 1 && "lg:grid-cols-2")}>
        <LatestPaperCard pub={lead} isLead className={cn(rest.length > 1 && "lg:col-span-2")} />
        {rest.map((pub) => (
          <LatestPaperCard key={pub._id} pub={pub} />
        ))}
      </div>

      <Button asChild variant="outline" className="h-11 w-full gap-2 px-5 active:scale-[0.97] sm:w-auto">
        <Link href="/research">
          View all research
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </Button>
    </section>
  );
}
