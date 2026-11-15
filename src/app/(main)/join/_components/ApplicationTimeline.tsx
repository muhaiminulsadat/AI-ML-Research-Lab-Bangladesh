import { cn } from "@/lib/utils";
import { RECRUITMENT_STATUSES, STATUS_LABELS } from "@/constants/recruitment";

const STAGES = RECRUITMENT_STATUSES.filter((status) => status !== "rejected");

export default function ApplicationTimeline({ current = STAGES[0] }: { current?: string }) {
  const currentIndex = Math.max(0, STAGES.findIndex((s) => s === current));

  return (
    <ol aria-label="Application status" className="grid grid-cols-4">
      {STAGES.map((status, index) => {
        const isReached = index <= currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <li key={status} aria-current={isCurrent ? "step" : undefined} className="relative flex flex-col items-center gap-2 text-center">
            {index > 0 && (
              <span
                aria-hidden
                className={cn("absolute right-1/2 top-[5px] h-px w-full", isReached ? "bg-primary" : "bg-border")}
              />
            )}
            <span
              aria-hidden
              className={cn(
                "relative size-[11px] rounded-full border-2",
                isCurrent && "border-primary bg-primary ring-4 ring-primary/15",
                isReached && !isCurrent && "border-primary bg-primary",
                !isReached && "border-border bg-card",
              )}
            />
            <span className={cn("text-[11px] font-medium leading-tight", isCurrent ? "text-foreground" : "text-muted-foreground")}>
              {STATUS_LABELS[status]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
