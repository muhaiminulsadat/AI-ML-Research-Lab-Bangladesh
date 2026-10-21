import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import {
  DIVISION_LABELS,
  WEEKLY_HOURS_LABELS,
  ACADEMIC_LEVEL_LABELS,
} from "@/constants/recruitment";

export default function StepReview() {
  const { formData } = useRecruitmentFormStore();

  return (
    <div className="space-y-4">
      <Card className="border-border/60 bg-card/60">
        <CardContent className="p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Academic Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground text-xs">Name:</span>
              <p className="font-medium">{formData.name}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Email:</span>
              <p className="font-medium">{formData.email}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">University:</span>
              <p className="font-medium">{formData.institution}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Department:</span>
              <p className="font-medium">{formData.department}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Degree:</span>
              <p className="font-medium">
                {ACADEMIC_LEVEL_LABELS[formData.academicLevel] || formData.academicLevel}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Standing:</span>
              <p className="font-medium">{formData.academicYear || "—"}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Graduation / Session:</span>
              <p className="font-medium">{formData.expectedGraduation}</p>
            </div>
            {formData.studentId && (
              <div>
                <span className="text-muted-foreground text-xs">Student ID:</span>
                <p className="font-medium">{formData.studentId}</p>
              </div>
            )}
            {formData.cgpa && (
              <div>
                <span className="text-muted-foreground text-xs">CGPA:</span>
                <p className="font-medium">{formData.cgpa}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card/60">
        <CardContent className="p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Track & Commitment
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground text-xs">Division:</span>
              <p className="font-medium">
                {DIVISION_LABELS[formData.division] || formData.division}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Experience:</span>
              <p className="font-medium capitalize">{formData.experienceLevel}</p>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Commitment:</span>
              <p className="font-medium">
                {WEEKLY_HOURS_LABELS[formData.weeklyHours] || formData.weeklyHours}
              </p>
            </div>
          </div>
          {formData.researchInterests.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-border/40">
              <span className="text-muted-foreground text-xs">Interests:</span>
              <div className="flex flex-wrap gap-1.5">
                {formData.researchInterests.map((interest) => (
                  <Badge key={interest} variant="secondary" className="text-xs">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60 bg-card/60">
        <CardContent className="p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Resume & Motivation
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground text-xs">Resume:</span>
              <a
                href={formData.cvLink}
                target="_blank"
                rel="noreferrer"
                className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
              >
                View Document <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div>
              <span className="text-muted-foreground text-xs">Statement:</span>
              <p className="text-xs text-foreground/90 mt-1 whitespace-pre-wrap rounded-md bg-muted/40 p-2.5">
                {formData.statementOfPurpose}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
