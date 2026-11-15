import Link from "next/link";
import toast from "react-hot-toast";
import { Check, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import { ACADEMIC_LEVEL_LABELS, DIVISION_LABELS, WEEKLY_HOURS_LABELS } from "@/constants/recruitment";
import ApplicationTimeline from "./ApplicationTimeline";
import ApplicationTicket from "./ApplicationTicket";

const PRESS = "active:scale-[0.97] transition-[transform,background-color] duration-150 ease-out";

export default function SuccessView() {
  const { submittedId, formData, resetForm } = useRecruitmentFormStore();
  const firstName = formData.name.trim().split(/\s+/)[0];
  const division = DIVISION_LABELS[formData.division] || formData.division;
  const ticketFields = [
    { label: "Degree", value: ACADEMIC_LEVEL_LABELS[formData.academicLevel] || formData.academicLevel },
    { label: "Commitment", value: WEEKLY_HOURS_LABELS[formData.weeklyHours] || formData.weeklyHours },
  ].filter((field) => field.value);

  const copyReference = async () => {
    if (!submittedId) return;
    try {
      await navigator.clipboard.writeText(submittedId);
      toast.success("Reference ID copied");
    } catch {
      toast.error("Could not copy. Select the ID manually.");
    }
  };

  return (
    <div className="space-y-7 px-4 py-8 animate-in fade-in-0 slide-in-from-bottom-2 duration-500 ease-out motion-reduce:animate-none sm:px-10 sm:py-10">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10 animate-in zoom-in-50 duration-500 ease-out motion-reduce:animate-none">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check aria-hidden strokeWidth={3} className="size-5" />
          </span>
        </span>
        <h2 className="mt-5 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
          {firstName ? `Thanks, ${firstName}.` : "Application received."}
        </h2>
        <p className="mt-2 max-w-sm text-pretty text-[15px] leading-relaxed text-muted-foreground">
          Your application is in. We will reach you at <span className="font-medium text-foreground">{formData.email}</span>.
        </p>
      </div>

      <div>
        <div aria-hidden className="relative z-10 mx-auto h-3 w-[calc(100%-1rem)] rounded-full border border-border bg-black shadow-[inset_0_2px_4px_rgb(0_0_0/0.9)]" />
        <div className="-mt-1.5 overflow-hidden px-1 pb-8 pt-1.5">
          <div className="duration-1000 ease-out animate-in fade-in-0 slide-in-from-top-[70%] fill-mode-backwards motion-reduce:animate-none">
            <div className="-rotate-1 transition-transform duration-300 ease-out hover:rotate-0 hover:scale-[1.01] motion-reduce:rotate-0">
              <ApplicationTicket
                referenceId={submittedId}
                name={formData.name}
                origin={formData.institution}
                destination={division}
                fields={ticketFields}
                onCopy={copyReference}
              />
            </div>
          </div>
        </div>
      </div>

      <ApplicationTimeline />

      <div className="grid gap-3 sm:grid-cols-2">
        <Button asChild variant="outline" className={`h-10 gap-2 px-4 ${PRESS}`}>
          <Link href="/">
            <Home aria-hidden className="size-4" />
            Back to Home
          </Link>
        </Button>
        <Button type="button" className={`h-10 gap-2 px-4 ${PRESS}`} onClick={resetForm}>
          <RotateCcw aria-hidden className="size-4" />
          Submit Another
        </Button>
      </div>
    </div>
  );
}
