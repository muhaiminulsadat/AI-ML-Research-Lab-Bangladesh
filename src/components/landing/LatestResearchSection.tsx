import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublications } from "@/actions/publication.action";
import { Button } from "@/components/ui/button";
import { getThreadPeople } from "@/lib/authorThreads";
import type { Publication } from "@/lib/research";
import ResearchThreads from "./ResearchThreads";
import SectionHeading from "./SectionHeading";

const MAX_PAPERS = 3;

export default async function LatestResearchSection() {
  const result = await getPublications(false, "published");
  const papers: Publication[] = result.success ? result.data.slice(0, MAX_PAPERS) : [];
  if (papers.length === 0) return null;

  return (
    <section
      aria-labelledby="latest-research-heading"
      className="grid gap-y-6 border-t border-border/30 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
    >
      <SectionHeading id="latest-research-heading" eyebrow="Publications" title="Latest research" />

      <div className="sm:col-span-2 sm:row-start-2">
        <ResearchThreads papers={papers} people={getThreadPeople(papers)} />
      </div>

      <Button asChild variant="outline" className="h-11 gap-2 px-5 text-sm active:scale-[0.97] sm:col-start-2 sm:row-start-1">
        <Link href="/research">
          View all research
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </Button>
    </section>
  );
}
