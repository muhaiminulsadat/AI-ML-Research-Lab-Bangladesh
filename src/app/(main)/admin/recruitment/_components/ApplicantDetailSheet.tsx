"use client";

import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  ExternalLink,
  UserCheck,
  CheckCircle,
  XCircle,
  Star,
  Loader2,
} from "lucide-react";
import {
  adminUpdateApplicationStatus,
  adminAcceptAndCreateMember,
} from "@/actions/recruitment.action";
import {
  DIVISION_LABELS,
  WEEKLY_HOURS_LABELS,
  ACADEMIC_LEVEL_LABELS,
} from "@/constants/recruitment";
import toast from "react-hot-toast";

interface ApplicantDetailSheetProps {
  application: any | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export default function ApplicantDetailSheet({
  application,
  isOpen,
  onClose,
  onUpdated,
}: ApplicantDetailSheetProps) {
  const [notes, setNotes] = useState(application?.reviewerNotes || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setNotes(application?.reviewerNotes || "");
  }, [application]);

  if (!application) return null;

  const handleStatusChange = async (
    newStatus: "pending" | "under_review" | "shortlisted" | "accepted" | "rejected"
  ) => {
    setIsSubmitting(true);
    const res = await adminUpdateApplicationStatus(application._id, newStatus, notes);
    setIsSubmitting(false);

    if (!res.success) {
      toast.error(res.message || "Failed to update status.");
      return;
    }

    toast.success(`Application marked as ${newStatus}.`);
    onUpdated();
  };

  const handlePromoteToMember = async () => {
    setIsSubmitting(true);
    const res = await adminAcceptAndCreateMember(application._id, "member");
    setIsSubmitting(false);

    if (!res.success) {
      toast.error(res.message || "Failed to promote applicant.");
      return;
    }

    toast.success(res.message || "Applicant successfully onboarded as Member!");
    onUpdated();
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto space-y-6">
        <SheetHeader className="text-left space-y-1">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-bold">
              {application.name}
            </SheetTitle>
            <Badge variant="outline" className="text-xs uppercase font-semibold">
              {application.status}
            </Badge>
          </div>
          <SheetDescription className="text-xs">
            {application.email} • {application.phone}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 text-xs">
          <div className="p-3 rounded-lg border border-border/60 bg-muted/20 space-y-2">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              Academic Background
            </h4>
            <div className="grid grid-cols-2 gap-2 text-muted-foreground">
              <div>
                <span>University: </span>
                <strong className="text-foreground">{application.institution}</strong>
              </div>
              <div>
                <span>Department: </span>
                <strong className="text-foreground">{application.department}</strong>
              </div>
              <div>
                <span>Degree: </span>
                <strong className="text-foreground">
                  {ACADEMIC_LEVEL_LABELS[application.academicLevel] || application.academicLevel}
                </strong>
              </div>
              <div>
                <span>Standing: </span>
                <strong className="text-foreground">
                  {application.academicYear || "—"}
                </strong>
              </div>
              <div>
                <span>Session / Graduation: </span>
                <strong className="text-foreground">
                  {application.expectedGraduation}
                </strong>
              </div>
              {application.studentId && (
                <div>
                  <span>Student ID: </span>
                  <strong className="text-foreground">
                    {application.studentId}
                  </strong>
                </div>
              )}
              {application.cgpa && (
                <div>
                  <span>CGPA: </span>
                  <strong className="text-foreground">
                    {application.cgpa}
                  </strong>
                </div>
              )}
            </div>
          </div>

          <div className="p-3 rounded-lg border border-border/60 bg-muted/20 space-y-2">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              Track & Profile
            </h4>
            <div className="grid grid-cols-2 gap-2 text-muted-foreground">
              <div>
                <span>Division: </span>
                <strong className="text-foreground">
                  {DIVISION_LABELS[application.division] || application.division}
                </strong>
              </div>
              <div>
                <span>Experience: </span>
                <strong className="text-foreground capitalize">
                  {application.experienceLevel}
                </strong>
              </div>
              <div className="col-span-2">
                <span>Commitment: </span>
                <strong className="text-foreground">
                  {WEEKLY_HOURS_LABELS[application.weeklyHours] || application.weeklyHours}
                </strong>
              </div>
            </div>

            {application.researchInterests?.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-1">
                {application.researchInterests.map((interest: string) => (
                  <Badge key={interest} variant="secondary" className="text-[10px]">
                    {interest}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <h4 className="font-semibold text-foreground uppercase tracking-wider text-[11px]">
              Profile Links & Resume
            </h4>
            <div className="flex flex-wrap gap-2">
              <a
                href={application.cvLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90"
              >
                Open Resume / CV <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {application.github && (
                <a
                  href={application.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border/60 hover:bg-muted text-xs"
                >
                  GitHub <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {application.linkedin && (
                <a
                  href={application.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border/60 hover:bg-muted text-xs"
                >
                  LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <h4 className="font-semibold text-foreground uppercase tracking-wider text-[11px]">
              Statement of Purpose
            </h4>
            <div className="p-3 bg-muted/40 rounded-lg whitespace-pre-wrap text-foreground/90 text-xs">
              {application.statementOfPurpose}
            </div>
          </div>

          {application.priorExperience && (
            <div className="space-y-1">
              <h4 className="font-semibold text-foreground uppercase tracking-wider text-[11px]">
                Prior Experience
              </h4>
              <div className="p-3 bg-muted/40 rounded-lg whitespace-pre-wrap text-foreground/90 text-xs">
                {application.priorExperience}
              </div>
            </div>
          )}

          <div className="space-y-1.5 pt-2 border-t border-border/60">
            <h4 className="font-semibold text-foreground uppercase tracking-wider text-[11px]">
              Reviewer Notes
            </h4>
            <Textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Internal evaluation notes..."
              className="text-xs"
            />
          </div>

          <div className="space-y-2 pt-2">
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={() => handleStatusChange("shortlisted")}
                className="gap-1 text-xs"
              >
                <Star className="w-3.5 h-3.5 text-blue-500" />
                Shortlist
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={() => handleStatusChange("accepted")}
                className="gap-1 text-xs"
              >
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                Accept
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={() => handleStatusChange("rejected")}
                className="gap-1 text-xs text-destructive hover:bg-destructive/10"
              >
                <XCircle className="w-3.5 h-3.5 text-rose-500" />
                Reject
              </Button>
            </div>

            <Button
              variant="default"
              size="sm"
              disabled={isSubmitting || application.status === "accepted"}
              onClick={handlePromoteToMember}
              className="w-full gap-2 text-xs"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <UserCheck className="w-3.5 h-3.5" />
              )}
              {application.status === "accepted"
                ? "Already Onboarded as Lab Member"
                : "Accept & Onboard as Lab Member"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
