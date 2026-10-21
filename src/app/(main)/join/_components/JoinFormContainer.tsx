"use client";

import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import { submitRecruitmentApplication } from "@/actions/recruitment.action";
import StepIndicator from "./StepIndicator";
import StepAcademic from "./StepAcademic";
import StepTrack from "./StepTrack";
import StepProfile from "./StepProfile";
import StepReview from "./StepReview";
import SuccessView from "./SuccessView";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Loader2, Send } from "lucide-react";
import toast from "react-hot-toast";

export default function JoinFormContainer() {
  const {
    currentStep,
    formData,
    isSubmitting,
    isSubmitted,
    nextStep,
    prevStep,
    goToStep,
    setSubmitting,
    setSubmitted,
  } = useRecruitmentFormStore();

  if (isSubmitted) {
    return <SuccessView />;
  }

  const handleSubmit = async () => {
    setSubmitting(true);
    const result = await submitRecruitmentApplication(formData);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.message || "Failed to submit application.");
      return;
    }

    toast.success("Application submitted successfully!");
    setSubmitted(result.data?.id || null);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <StepIndicator currentStep={currentStep} onStepClick={goToStep} />

      <Card className="border-border/60 bg-card shadow-sm">
        <CardContent className="p-6 sm:p-8 space-y-6">
          {currentStep === 1 && <StepAcademic />}
          {currentStep === 2 && <StepTrack />}
          {currentStep === 3 && <StepProfile />}
          {currentStep === 4 && <StepReview />}

          <div className="flex items-center justify-between pt-4 border-t border-border/40">
            {currentStep > 1 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={prevStep}
                disabled={isSubmitting}
                className="gap-1.5 text-xs active:scale-[0.97] transition-transform"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </Button>
            ) : (
              <div />
            )}

            {currentStep < 4 ? (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={nextStep}
                className="gap-1.5 text-xs active:scale-[0.97] transition-transform"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="gap-1.5 text-xs active:scale-[0.97] transition-transform"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
