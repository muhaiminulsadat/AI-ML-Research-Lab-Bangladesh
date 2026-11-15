import type { ReactNode } from "react";
import { PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { JOIN_STEPS } from "./joinSteps";

interface ReviewSectionProps {
  title: string;
  step: number;
  onEdit: () => void;
  children: ReactNode;
}

interface ReviewItemProps {
  label: string;
  stacked?: boolean;
  className?: string;
  children: ReactNode;
}

export function ReviewItem({ label, stacked = false, className, children }: ReviewItemProps) {
  return (
    <div
      className={cn(
        "min-w-0 py-3",
        stacked ? "space-y-1.5" : "grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] items-baseline gap-4",
        className,
      )}
    >
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm font-medium text-foreground">{children}</dd>
    </div>
  );
}

export default function ReviewSection({ title, step, onEdit, children }: ReviewSectionProps) {
  const Icon = JOIN_STEPS.find((s) => s.id === step)?.icon;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background/40">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          {Icon && (
            <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-card text-primary">
              <Icon aria-hidden className="size-4" />
            </span>
          )}
          <div className="leading-tight">
            <p className="text-[11px] font-medium tabular-nums text-muted-foreground">Step {step}</p>
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onEdit}
          aria-label={`Edit ${title}`}
          className="h-8 gap-1.5 rounded-full px-3 text-xs active:scale-[0.97]"
        >
          <PencilLine aria-hidden className="size-3.5" />
          Edit
        </Button>
      </div>
      <dl className="divide-y divide-border px-4">{children}</dl>
    </section>
  );
}
