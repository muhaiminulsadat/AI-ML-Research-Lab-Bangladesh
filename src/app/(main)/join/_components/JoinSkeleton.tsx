import { Skeleton } from "@/components/ui/skeleton";

export default function JoinSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-10">
      <Skeleton className="h-72 rounded-2xl lg:h-[34rem]" />
      <Skeleton className="h-[36rem] rounded-2xl" />
    </div>
  );
}
