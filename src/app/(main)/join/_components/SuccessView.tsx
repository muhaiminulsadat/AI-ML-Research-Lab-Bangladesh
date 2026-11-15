import Link from "next/link";
import toast from "react-hot-toast";
import { Check, Copy, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import { DIVISION_LABELS } from "@/constants/recruitment";
import ApplicationTimeline from "./ApplicationTimeline";

const PRESS = "active:scale-[0.97] transition-[transform,background-color] duration-150 ease-out";
const NOTCH = "absolute top-1/2 size-5 -translate-y-1/2 rounded-full border border-border bg-card";

export default function SuccessView() {
  const { submittedId, formData, resetForm } = useRecruitmentFormStore();
  const firstName = formData.name.trim().split(/\s+/)[0];
  const division = DIVISION_LABELS[formData.division] || formData.division;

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

      <div className="overflow-hidden rounded-xl border border-border bg-background">
        <div className="space-y-4 p-5">
          {submittedId && (
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Reference</p>
                <p className="mt-1 truncate font-mono text-base font-semibold text-foreground sm:text-lg">{submittedId}</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={copyReference} aria-label="Copy reference ID" className={`h-8 gap-1.5 rounded-full px-3 text-xs ${PRESS}`}>
                <Copy aria-hidden className="size-3.5" />
                Copy
              </Button>
            </div>
          )}
          {division && (
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Division</span>
              <span className="font-medium text-foreground">{division}</span>
            </div>
          )}
        </div>
        <div aria-hidden className="relative">
          <span className={`${NOTCH} -left-2.5`} />
          <span className={`${NOTCH} -right-2.5`} />
          <div className="mx-5 border-t border-dashed border-border" />
        </div>
        <div className="p-5">
          <ApplicationTimeline />
        </div>
      </div>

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
