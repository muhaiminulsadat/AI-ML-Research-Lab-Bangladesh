import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { JOIN_STEPS } from "./joinSteps";

interface StepIndicatorProps {
  currentStep: number;
  isComplete?: boolean;
  onStepClick?: (step: number) => void;
}

export default function StepIndicator({
  currentStep,
  isComplete = false,
  onStepClick,
}: StepIndicatorProps) {
  return (
    <nav aria-label="Application steps">
      <ol className="space-y-1">
        {JOIN_STEPS.map((step, index) => {
          const isDone = isComplete || currentStep > step.id;
          const isCurrent = !isComplete && currentStep === step.id;
          const isClickable = Boolean(onStepClick && isDone && !isComplete);
          const isLast = index === JOIN_STEPS.length - 1;
          const Icon = step.icon;

          return (
            <li key={step.id} className="relative">
              {!isLast && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-[21.5px] top-[42px] h-[calc(100%-36px)] w-px transition-colors duration-300",
                    isDone ? "bg-primary/60" : "bg-border",
                  )}
                />
              )}
              <button
                type="button"
                disabled={!isClickable}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => isClickable && onStepClick?.(step.id)}
                className={cn(
                  "flex w-full items-center gap-3.5 rounded-lg p-1.5 pr-3 text-left transition-[background-color,transform] duration-150 ease-out focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isCurrent && "bg-muted/60",
                  isClickable && "cursor-pointer hover:bg-muted/60 active:scale-[0.97]",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors duration-200",
                    isDone && "border-primary bg-primary text-primary-foreground",
                    isCurrent && "border-primary bg-primary/10 text-primary",
                    !isDone && !isCurrent && "border-border bg-background text-muted-foreground",
                  )}
                >
                  {isDone ? <Check aria-hidden className="size-4" /> : <Icon aria-hidden className="size-4" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium tabular-nums text-muted-foreground">
                    Step {step.id}
                  </span>
                  <span
                    className={cn(
                      "block text-sm font-semibold",
                      isCurrent || isDone ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {step.label}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
