"use client";

import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import toast from "react-hot-toast";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import { submitRecruitmentApplication } from "@/actions/recruitment.action";
import StepIndicator from "./StepIndicator";
import StepProgress from "./StepProgress";
import StepAcademic from "./StepAcademic";
import StepTrack from "./StepTrack";
import StepProfile from "./StepProfile";
import StepReview from "./StepReview";
import StepNav from "./StepNav";
import SuccessView from "./SuccessView";
import { JOIN_STEPS } from "./joinSteps";

const STEP_VIEWS: Record<number, () => ReactNode> = {
  1: () => <StepAcademic />,
  2: () => <StepTrack />,
  3: () => <StepProfile />,
  4: () => <StepReview />,
};

const PANEL_CLASS = "overflow-hidden rounded-2xl border border-border bg-card";

export default function JoinFormContainer({ children }: { children?: ReactNode }) {
  const { currentStep, formData, isSubmitting, isSubmitted, nextStep, prevStep, goToStep, setSubmitting, setSubmitted } =
    useRecruitmentFormStore();
  const panelRef = useRef<HTMLDivElement>(null);
  const totalSteps = JOIN_STEPS.length;
  const step = JOIN_STEPS.find((s) => s.id === currentStep) ?? JOIN_STEPS[0];

  useEffect(() => {
    const panel = panelRef.current;
    if (panel && panel.getBoundingClientRect().top < 0) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentStep, isSubmitted]);

  const handleSubmit = async () => {
    setSubmitting(true);
    const result = await submitRecruitmentApplication(formData);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.message || "Failed to submit application.");
      return;
    }

    toast.success("Application submitted successfully!");
    setSubmitted(result.data?.referenceCode || result.data?.id || null);
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (currentStep === totalSteps) {
      void handleSubmit();
      return;
    }
    if (nextStep()) return;
    const { errors } = useRecruitmentFormStore.getState();
    const firstInvalid = Object.keys(errors).find((key) => errors[key]);
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-10">
      <aside className="relative space-y-7 overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-7 lg:sticky lg:top-28 lg:self-start">
        {children}
        <div className="border-t border-border pt-5 lg:hidden">
          <StepProgress currentStep={currentStep} isComplete={isSubmitted} onStepClick={goToStep} />
        </div>
        <div className="hidden border-t border-border pt-6 lg:block">
          <StepIndicator currentStep={currentStep} isComplete={isSubmitted} onStepClick={goToStep} />
        </div>
      </aside>

      <div ref={panelRef} className="min-w-0 scroll-mt-28 space-y-5">
        {isSubmitted ? (
          <div className={PANEL_CLASS}>
            <SuccessView />
          </div>
        ) : (
          <>
            <form noValidate onSubmit={handleFormSubmit} className={PANEL_CLASS}>
              <header className="border-b border-border px-4 py-4 sm:px-8 sm:py-5">
                <p aria-live="polite" className="text-xs font-medium tabular-nums text-muted-foreground">
                  Step {step.id} of {totalSteps}
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-foreground">{step.title}</h2>
              </header>
              <div
                key={currentStep}
                className="px-4 py-6 sm:py-7 animate-in fade-in-0 slide-in-from-bottom-2 duration-300 ease-out motion-reduce:animate-none sm:px-8"
              >
                {STEP_VIEWS[currentStep]?.()}
              </div>
              <StepNav currentStep={currentStep} totalSteps={totalSteps} isSubmitting={isSubmitting} onBack={prevStep} />
            </form>
          </>
        )}
      </div>
    </div>
  );
}
