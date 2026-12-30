import { Skeleton } from "@/components/ui/skeleton";

export default function LatestResearchSkeleton() {
  return (
    <div aria-hidden className="space-y-8 sm:space-y-10">
      <div className="space-y-4">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-9 w-64" />
      </div>
      <Skeleton className="h-72 w-full rounded-2xl" />
      <Skeleton className="h-11 w-full sm:w-44" />
    </div>
  );
}
