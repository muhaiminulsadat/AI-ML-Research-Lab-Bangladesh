import { Images } from "lucide-react";
import { getActivityWorkshops } from "@/actions/workshop.action";
import { ActivityCard } from "./ActivityCard";
import { FeaturedActivityCard } from "./FeaturedActivityCard";
import { Skeleton } from "@/components/ui/skeleton";

function EmptyState() {
  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-border/50 bg-card/80 px-4 py-28 text-center backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-20" />
      <div className="relative z-10 flex flex-col items-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-border/50 bg-muted/40">
          <Images className="h-7 w-7 text-muted-foreground/30" />
        </div>
        <h3 className="mb-2 text-lg font-semibold tracking-tight text-foreground">
          No archives yet
        </h3>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
          Our gallery is empty for now. Check back soon for photos and
          highlights from upcoming events.
        </p>
      </div>
    </div>
  );
}

function ActivityGridSkeleton() {
  return (
    <div className="space-y-12">
      <div className="grid h-[420px] animate-pulse overflow-hidden rounded-2xl border border-border/50 bg-card md:grid-cols-[1.35fr_1fr]">
        <Skeleton className="h-full rounded-none bg-muted/25" />
        <div className="flex flex-col justify-center gap-5 p-8 md:p-10">
          <Skeleton className="h-6 w-32 rounded-full bg-muted/30" />
          <div className="space-y-3">
            <Skeleton className="h-8 w-full bg-muted/25" />
            <Skeleton className="h-8 w-4/5 bg-muted/25" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full bg-muted/20" />
            <Skeleton className="h-4 w-3/4 bg-muted/20" />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="border-b border-border/50 pb-4">
          <Skeleton className="h-8 w-36 bg-muted/30" />
          <Skeleton className="mt-2 h-4 w-48 bg-muted/20" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-2xl border border-border/50 bg-card"
            >
              <Skeleton className="aspect-[16/10] rounded-none bg-muted/25" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-3 w-28 rounded-full bg-muted/20" />
                <Skeleton className="h-5 w-3/4 bg-muted/20" />
                <Skeleton className="h-3.5 w-full rounded-full bg-muted/15" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export { ActivityGridSkeleton };

export async function ActivitiesGrid() {
  const { data: activities = [] } = await getActivityWorkshops();

  if (!activities || activities.length === 0) {
    return <EmptyState />;
  }

  const featured = activities[0];
  const rest = activities.slice(1);

  return (
    <div className="space-y-12 md:space-y-16">
      <FeaturedActivityCard activity={featured} />

      {rest.length > 0 && (
        <section>
          <header className="mb-8 flex flex-col gap-4 border-b border-border/50 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary/55">
                Archive collection
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                Past events
              </h2>
              <p className="text-sm text-muted-foreground">
                {rest.length} more {rest.length === 1 ? "entry" : "entries"} in
                the gallery
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <span className="h-px w-8 bg-border" />
              <span className="tabular-nums">{activities.length} total</span>
              <span className="h-px w-8 bg-border" />
            </div>
          </header>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {rest.map((activity, index) => (
              <div
                key={activity._id}
                className="animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-500"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ActivityCard activity={activity} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
