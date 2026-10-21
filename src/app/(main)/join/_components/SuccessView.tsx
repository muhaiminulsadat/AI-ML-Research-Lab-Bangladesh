import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";

export default function SuccessView() {
  const { submittedId, resetForm } = useRecruitmentFormStore();

  return (
    <Card className="max-w-xl mx-auto border-border/60 bg-card text-center">
      <CardContent className="p-8 space-y-6">
        <div className="w-14 h-14 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Application Received</h2>
          <p className="text-sm text-muted-foreground">
            Thank you for applying to the AI & ML Research Lab. Your submission is now under review.
          </p>
        </div>
        {submittedId && (
          <div className="p-3 bg-muted/40 rounded-lg text-xs font-mono text-muted-foreground">
            Reference ID: <span className="text-foreground font-semibold">{submittedId}</span>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto gap-2 text-xs">
              <Home className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
          <Button
            variant="default"
            className="w-full sm:w-auto gap-2 text-xs"
            onClick={resetForm}
          >
            <RotateCcw className="w-4 h-4" />
            Submit Another
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
