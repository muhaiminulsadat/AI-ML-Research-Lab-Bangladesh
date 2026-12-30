import { Skeleton } from "@/components/ui/skeleton";

export default function LatestResearchSkeleton() {
  return (
    <div aria-hidden className="space-y-6 border-t border-border/30">
      <div className="flex flex-col items-center gap-4 sm:items-start">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-56 sm:h-9 sm:w-64" />
      </div>
      {Array.from({ length: 2 }, (_, i) => (
        <div key={i} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-5 border-t border-border pt-8 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-8">
          <Skeleton className="aspect-[3/4] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-3/4 max-w-sm" />
            <Skeleton className="h-6 w-full max-w-2xl" />
            <Skeleton className="h-6 w-2/3 max-w-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
