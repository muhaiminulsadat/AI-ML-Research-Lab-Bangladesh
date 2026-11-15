import { BadgeCheck, Inbox, ListChecks, Search, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { RECRUITMENT_STATUSES, STATUS_LABELS } from "@/constants/recruitment";

const STAGES = RECRUITMENT_STATUSES.filter((status) => status !== "rejected");
const STAGE_ICONS: Record<string, LucideIcon> = {
  pending: Inbox,
  under_review: Search,
  shortlisted: ListChecks,
  accepted: BadgeCheck,
};

export default function ApplicationTimeline({ current = STAGES[0] }: { current?: string }) {
  const currentIndex = Math.max(0, STAGES.findIndex((s) => s === current));

  return (
    <ol aria-label="Application status" className="grid grid-cols-4 rounded-xl border border-border bg-background/40 px-2 py-4">
      {STAGES.map((status, index) => {
        const isReached = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const Icon = STAGE_ICONS[status] ?? Inbox;
        return (
          <li key={status} aria-current={isCurrent ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
            {index > 0 && (
              <span
                aria-hidden
                className={cn("absolute left-[calc(-50%+1.25rem)] right-[calc(50%+1.25rem)] top-4 h-0.5 rounded-full", isReached ? "bg-primary" : "bg-border")}
              />
            )}
            <span
              aria-hidden
              className={cn(
                "relative flex size-8 items-center justify-center rounded-full border",
                isCurrent && "border-primary bg-primary text-primary-foreground",
                isReached && !isCurrent && "border-primary bg-primary/15 text-primary",
                !isReached && "border-border bg-card text-muted-foreground",
              )}
            >
              {isCurrent && <span className="absolute inset-0 animate-ping rounded-full bg-primary/40 [animation-duration:2s] motion-reduce:hidden" />}
              <Icon className="relative size-4" />
            </span>
            <span className={cn("text-[11px] font-medium leading-tight", isCurrent ? "text-foreground" : "text-muted-foreground")}>
              {STATUS_LABELS[status]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
