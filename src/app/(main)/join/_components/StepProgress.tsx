import { Progress } from "@/components/ui/progress";
import { JOIN_STEPS } from "./joinSteps";

interface StepProgressProps {
  currentStep: number;
}

export default function StepProgress({ currentStep }: StepProgressProps) {
  const total = JOIN_STEPS.length;
  const step = JOIN_STEPS.find((s) => s.id === currentStep) ?? JOIN_STEPS[0];
  const next = JOIN_STEPS.find((s) => s.id === currentStep + 1);

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="font-semibold text-foreground">
          <span className="tabular-nums text-muted-foreground">
            {step.id}/{total}
          </span>{" "}
          {step.label}
        </span>
        {next && <span className="text-muted-foreground">Next: {next.label}</span>}
      </div>
      <Progress
        value={(currentStep / total) * 100}
        aria-label={`Step ${step.id} of ${total}`}
        className="h-1"
      />
    </div>
  );
}
