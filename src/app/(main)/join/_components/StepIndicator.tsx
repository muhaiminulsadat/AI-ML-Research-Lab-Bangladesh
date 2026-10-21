import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

const steps = [
  { id: 1, label: "Academic" },
  { id: 2, label: "Track" },
  { id: 3, label: "Profile" },
  { id: 4, label: "Review" },
];

export default function StepIndicator({
  currentStep,
  onStepClick,
}: StepIndicatorProps) {
  return (
    <div className="w-full max-w-xl mx-auto py-2">
      <div className="grid grid-cols-4 gap-2">
        {steps.map((step) => {
          const isDone = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isClickable = Boolean(onStepClick && isDone);

          return (
            <button
              key={step.id}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onStepClick?.(step.id)}
              className={cn(
                "flex flex-col items-center gap-2 p-1 rounded-lg transition-all text-center",
                isClickable && "cursor-pointer hover:opacity-80 active:scale-[0.97]"
              )}
            >
              <div
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold border transition-all duration-200",
                  isDone && "bg-primary border-primary text-primary-foreground",
                  isCurrent && "border-primary bg-primary/10 text-primary font-bold ring-2 ring-primary/20",
                  !isDone && !isCurrent && "border-border/60 bg-muted/40 text-muted-foreground"
                )}
              >
                {isDone ? <Check className="w-4 h-4" /> : step.id}
              </div>
              <span
                className={cn(
                  "text-xs font-medium",
                  isCurrent ? "text-foreground font-semibold" : "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
