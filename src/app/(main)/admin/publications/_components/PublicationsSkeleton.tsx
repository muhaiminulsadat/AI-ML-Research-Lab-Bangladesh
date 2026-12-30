import { Skeleton } from "@/components/ui/skeleton";

export default function PublicationsSkeleton() {
  return (
    <div aria-hidden className="space-y-5 sm:space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-11 w-20 sm:h-9 sm:w-36" />
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:justify-between">
        <Skeleton className="h-11 w-full sm:h-10 md:w-80" />
        <Skeleton className="h-11 w-full sm:h-10 md:w-80" />
      </div>
      <div className="divide-y divide-border rounded-xl border border-border bg-card">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4 p-4 sm:p-5 md:grid-cols-[5rem_minmax(0,1fr)_auto] md:gap-x-6">
            <Skeleton className="aspect-[3/4] w-full" />
            <div className="space-y-3">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-full max-w-xl" />
              <Skeleton className="h-4 w-3/4 max-w-sm" />
            </div>
            <Skeleton className="col-span-2 h-11 w-full sm:h-9 md:col-span-1 md:w-36" />
          </div>
        ))}
      </div>
    </div>
  );
}
