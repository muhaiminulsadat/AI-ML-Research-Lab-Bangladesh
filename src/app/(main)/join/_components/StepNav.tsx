import { ArrowLeft, ArrowRight, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StepNavProps {
  currentStep: number;
  totalSteps: number;
  isSubmitting: boolean;
  onBack: () => void;
}

const PRESS = "active:scale-[0.97] transition-[transform,background-color,opacity] duration-150 ease-out";

export default function StepNav({
  currentStep,
  totalSteps,
  isSubmitting,
  onBack,
}: StepNavProps) {
  const isLast = currentStep === totalSteps;

  return (
    <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-8">
      {currentStep > 1 ? (
        <Button
          type="button"
          variant="ghost"
          onClick={onBack}
          disabled={isSubmitting}
          className={`h-10 gap-1.5 px-3 text-muted-foreground hover:text-foreground ${PRESS}`}
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back
        </Button>
      ) : (
        <span />
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        className={`h-10 min-w-32 gap-2 px-5 sm:min-w-36 font-semibold ${PRESS}`}
      >
        {!isLast && (
          <>
            Continue
            <ArrowRight aria-hidden className="size-4" />
          </>
        )}
        {isLast && isSubmitting && (
          <>
            <Loader2 aria-hidden className="size-4 animate-spin" />
            Submitting...
          </>
        )}
        {isLast && !isSubmitting && (
          <>
            Submit Application
            <Send aria-hidden className="size-4" />
          </>
        )}
      </Button>
    </div>
  );
}
