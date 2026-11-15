import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import {
  DIVISION_LABELS,
  WEEKLY_HOURS_LABELS,
  ACADEMIC_LEVEL_LABELS,
  EXPERIENCE_LEVELS,
} from "@/constants/recruitment";
import ReviewSection, { ReviewItem } from "./ReviewSection";

function ReviewLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex max-w-full items-center gap-1.5 text-primary underline-offset-4 hover:underline"
    >
      <span className="truncate">{href.replace(/^https?:\/\//, "")}</span>
      <ExternalLink aria-hidden className="size-3.5 shrink-0" />
    </a>
  );
}

export default function StepReview() {
  const { formData, goToStep } = useRecruitmentFormStore();
  const experienceLabel =
    EXPERIENCE_LEVELS.find((lvl) => lvl.value === formData.experienceLevel)?.label ??
    formData.experienceLevel;
  const links = [
    { label: "GitHub", href: formData.github },
    { label: "LinkedIn", href: formData.linkedin },
    { label: "Website / Scholar", href: formData.portfolio },
  ].filter((link) => link.href);

  return (
    <div className="space-y-6">
      <ReviewSection title="Academic" onEdit={() => goToStep(1)}>
        <ReviewItem label="Name">{formData.name}</ReviewItem>
        <ReviewItem label="Email">{formData.email}</ReviewItem>
        <ReviewItem label="Phone"><span className="tabular-nums">{formData.phone}</span></ReviewItem>
        <ReviewItem label="University">{formData.institution}</ReviewItem>
        <ReviewItem label="Department">{formData.department}</ReviewItem>
        <ReviewItem label="Degree">{ACADEMIC_LEVEL_LABELS[formData.academicLevel] || formData.academicLevel}</ReviewItem>
        <ReviewItem label="Standing">{formData.academicYear}</ReviewItem>
        <ReviewItem label="Graduation / Session"><span className="tabular-nums">{formData.expectedGraduation}</span></ReviewItem>
        {formData.studentId && <ReviewItem label="Student ID"><span className="tabular-nums">{formData.studentId}</span></ReviewItem>}
        {formData.cgpa && <ReviewItem label="CGPA"><span className="tabular-nums">{formData.cgpa}</span></ReviewItem>}
      </ReviewSection>

      <ReviewSection title="Track" onEdit={() => goToStep(2)}>
        <ReviewItem label="Division">{DIVISION_LABELS[formData.division] || formData.division}</ReviewItem>
        <ReviewItem label="Experience">{experienceLabel}</ReviewItem>
        <ReviewItem label="Commitment">{WEEKLY_HOURS_LABELS[formData.weeklyHours] || formData.weeklyHours}</ReviewItem>
        {formData.researchInterests.length > 0 && (
          <ReviewItem label="Interests" className="sm:col-span-2">
            <span className="flex flex-wrap gap-1.5 pt-0.5">
              {formData.researchInterests.map((interest) => (
                <Badge key={interest} variant="secondary" className="text-xs font-medium">
                  {interest}
                </Badge>
              ))}
            </span>
          </ReviewItem>
        )}
      </ReviewSection>

      <ReviewSection title="Profile" onEdit={() => goToStep(3)}>
        <ReviewItem label="Resume" className="sm:col-span-2"><ReviewLink href={formData.cvLink} /></ReviewItem>
        {links.map((link) => (
          <ReviewItem key={link.label} label={link.label}><ReviewLink href={link.href} /></ReviewItem>
        ))}
        <ReviewItem label="Statement of Purpose" className="sm:col-span-2">
          <span className="block whitespace-pre-wrap font-normal leading-relaxed text-foreground/90">{formData.statementOfPurpose}</span>
        </ReviewItem>
        {formData.priorExperience && (
          <ReviewItem label="Prior Projects or Publications" className="sm:col-span-2">
            <span className="block whitespace-pre-wrap font-normal leading-relaxed text-foreground/90">{formData.priorExperience}</span>
          </ReviewItem>
        )}
      </ReviewSection>
    </div>
  );
}
