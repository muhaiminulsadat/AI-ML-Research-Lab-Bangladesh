import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { JOIN_STEPS } from "./joinSteps";

interface StepProgressProps {
  currentStep: number;
  isComplete?: boolean;
  onStepClick?: (step: number) => void;
}

export default function StepProgress({ currentStep, isComplete = false, onStepClick }: StepProgressProps) {
  const total = JOIN_STEPS.length;
  const step = JOIN_STEPS.find((s) => s.id === currentStep) ?? JOIN_STEPS[0];

  return (
    <nav aria-label="Application progress" className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <p aria-live="polite" className="text-sm font-semibold text-foreground">
          {isComplete ? "Submitted" : step.title}
        </p>
        <p className="text-xs font-medium tabular-nums text-muted-foreground">
          {isComplete ? total : step.id}/{total}
        </p>
      </div>
      <ol className="grid grid-cols-4 gap-2">
        {JOIN_STEPS.map((s) => {
          const isDone = isComplete || currentStep > s.id;
          const isCurrent = !isComplete && currentStep === s.id;
          const isClickable = Boolean(onStepClick && isDone && !isComplete);
          const Icon = isDone ? Check : s.icon;

          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!isClickable}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Step ${s.id}: ${s.label}`}
                onClick={() => isClickable && onStepClick?.(s.id)}
                className={cn(
                  "group flex w-full flex-col gap-2 rounded-md text-left outline-none transition-transform duration-150 ease-out focus-visible:ring-3 focus-visible:ring-ring/50",
                  isClickable && "cursor-pointer active:scale-[0.97]",
                )}
              >
                <span
                  className={cn(
                    "h-1 w-full rounded-full transition-colors duration-300",
                    isDone || isCurrent ? "bg-primary" : "bg-border",
                  )}
                />
                <span
                  className={cn(
                    "flex items-center gap-1.5 text-xs font-medium transition-colors",
                    isCurrent && "text-foreground",
                    isDone && "text-primary group-hover:text-foreground",
                    !isDone && !isCurrent && "text-muted-foreground",
                  )}
                >
                  <Icon aria-hidden className="size-3.5 shrink-0" />
                  <span className="hidden truncate min-[420px]:inline">{s.label}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
