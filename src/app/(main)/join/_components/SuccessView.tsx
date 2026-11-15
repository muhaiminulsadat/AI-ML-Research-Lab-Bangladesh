import Link from "next/link";
import toast from "react-hot-toast";
import { CheckCircle2, Copy, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";

const PRESS = "active:scale-[0.97] transition-[transform,background-color] duration-150 ease-out";

export default function SuccessView() {
  const { submittedId, resetForm } = useRecruitmentFormStore();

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
    <div className="space-y-7 px-4 py-8 sm:py-10 animate-in fade-in-0 zoom-in-95 duration-300 ease-out motion-reduce:animate-none sm:px-10">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <CheckCircle2 aria-hidden className="size-6" />
      </span>
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">Application Received</h2>
        <p className="max-w-prose text-[15px] leading-relaxed text-muted-foreground">
          Thank you for applying to the AI & ML Research Lab. Your submission is now under review.
        </p>
      </div>
      {submittedId && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 py-2 pl-4 pr-2">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Reference ID</p>
            <p className="truncate font-mono text-sm font-medium text-foreground">{submittedId}</p>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" onClick={copyReference} aria-label="Copy reference ID" className={PRESS}>
            <Copy aria-hidden className="size-4" />
          </Button>
        </div>
      )}
      <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row">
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
