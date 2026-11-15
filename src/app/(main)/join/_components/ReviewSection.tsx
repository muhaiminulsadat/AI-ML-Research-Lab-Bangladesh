import type { ReactNode } from "react";
import { PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ReviewSectionProps {
  title: string;
  onEdit: () => void;
  children: ReactNode;
}

interface ReviewItemProps {
  label: string;
  className?: string;
  children: ReactNode;
}

export function ReviewItem({ label, className, children }: ReviewItemProps) {
  return (
    <div className={cn("min-w-0 space-y-1", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm font-medium text-foreground">{children}</dd>
    </div>
  );
}

export default function ReviewSection({ title, onEdit, children }: ReviewSectionProps) {
  return (
    <section className="space-y-4 border-t border-border pt-6 first:border-t-0 first:pt-0">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {title}
        </h3>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onEdit}
          aria-label={`Edit ${title}`}
          className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground active:scale-[0.97]"
        >
          <PencilLine aria-hidden className="size-3.5" />
          Edit
        </Button>
      </div>
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>
    </section>
  );
}
