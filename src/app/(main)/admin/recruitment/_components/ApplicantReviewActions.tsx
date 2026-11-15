"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Check, Search, Star, StickyNote, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  adminUpdateApplicationStatus,
  adminAcceptAndCreateMember,
} from "@/actions/recruitment.action";
import { RecruitmentStatus, STATUS_LABELS } from "@/constants/recruitment";
import toast from "react-hot-toast";

interface ApplicantReviewActionsProps {
  application: any;
  onUpdated: () => void;
}

type OnboardingRole = "member" | "advisor" | "core_panel";

const ROLES: readonly OnboardingRole[] = ["member", "core_panel", "advisor"];
const roleLabel = (role: OnboardingRole) =>
  role === "core_panel" ? "Core Panel" : role.charAt(0).toUpperCase() + role.slice(1);

const TRIAGE: { status: RecruitmentStatus; label: string; icon: LucideIcon; className: string; active: string }[] = [
  { status: "shortlisted", label: "Shortlist", icon: Star, className: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20", active: "border-indigo-400 bg-indigo-500/25 text-white" },
  { status: "under_review", label: "Review", icon: Search, className: "border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20", active: "border-sky-400 bg-sky-500/25 text-white" },
  { status: "rejected", label: "Reject", icon: X, className: "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20", active: "border-rose-400 bg-rose-500/25 text-white" },
];

const SECTION_LABEL = "text-[11px] font-semibold uppercase tracking-wider text-indigo-300";

export default function ApplicantReviewActions({
  application,
  onUpdated,
}: ApplicantReviewActionsProps) {
  const [notes, setNotes] = useState(application.reviewerNotes || "");
  const [selectedRole, setSelectedRole] = useState<OnboardingRole>("member");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(Boolean(application.reviewerNotes));

  const handleStatusChange = async (newStatus: RecruitmentStatus) => {
    setIsSubmitting(true);
    const res = await adminUpdateApplicationStatus(
      application._id,
      newStatus,
      notes
    );
    setIsSubmitting(false);

    if (!res.success) {
      toast.error(res.message || "Failed to update status.");
      return;
    }

    toast.success(`Application updated to ${newStatus.replace("_", " ")}.`);
    onUpdated();
  };

  const handlePromoteToMember = async () => {
    setIsSubmitting(true);
    const res = await adminAcceptAndCreateMember(application._id, selectedRole);
    setIsSubmitting(false);

    if (!res.success) {
      toast.error(res.message || "Failed to onboard applicant.");
      return;
    }

    toast.success(res.message || "Applicant successfully onboarded!");
    onUpdated();
  };

  const isAccepted = application.status === "accepted";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className={SECTION_LABEL}>Triage Decision</span>
          {application.status && (
            <span className="truncate text-[11px] text-zinc-400">
              Current: <strong className="text-zinc-200">{STATUS_LABELS[application.status] || application.status}</strong>
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={isNotesOpen}
          aria-controls="reviewer-notes"
          onClick={() => setIsNotesOpen((open) => !open)}
          className={cn("h-8 shrink-0 gap-1.5 rounded-full px-3 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-white active:scale-[0.97]", isNotesOpen && "bg-white/[0.06] text-white")}
        >
          <StickyNote className="size-3.5" />
          Notes
          {notes.trim() && <span className="size-1.5 rounded-full bg-indigo-400" />}
        </Button>
      </div>

      {isNotesOpen && (
        <div className="space-y-1.5 animate-in fade-in-0 slide-in-from-bottom-1 duration-200">
          <div className="flex items-center justify-between">
            <Label htmlFor="reviewer-notes" className={SECTION_LABEL}>
              Reviewer Notes
            </Label>
            <span className="text-[10px] font-medium text-zinc-500">Internal only</span>
          </div>
          <Textarea
            id="reviewer-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Evaluation notes, interview assessment, or rationale..."
            className="resize-none border-white/10 bg-[#090a10] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-indigo-500 focus-visible:ring-1 focus-visible:ring-indigo-500/30"
          />
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {TRIAGE.map((option) => {
          const isCurrent = application.status === option.status;
          return (
            <Button
              key={option.status}
              type="button"
              variant="outline"
              disabled={isSubmitting}
              aria-pressed={isCurrent}
              onClick={() => handleStatusChange(option.status)}
              className={cn("h-11 flex-col gap-0.5 rounded-xl text-xs font-semibold transition-all active:scale-[0.96] sm:h-10 sm:flex-row sm:gap-1.5", option.className, isCurrent && option.active)}
            >
              <option.icon className="size-4" />
              {option.label}
            </Button>
          );
        })}
      </div>

      <div className="space-y-2 border-t border-white/[0.08] pt-3">
        <div className="flex items-center justify-between gap-3">
          <span className={SECTION_LABEL}>Onboard Role</span>
          <div role="radiogroup" aria-label="Onboard role" className="grid grid-cols-3 rounded-lg border border-white/10 bg-[#090a10] p-0.5">
            {ROLES.map((role) => (
              <button
                key={role}
                type="button"
                role="radio"
                aria-checked={selectedRole === role}
                onClick={() => setSelectedRole(role)}
                className={cn(
                  "h-8 rounded-md px-2.5 text-xs font-semibold transition-all active:scale-[0.97]",
                  selectedRole === role ? "bg-indigo-600 text-white shadow-xs" : "text-zinc-400 hover:text-zinc-200",
                )}
              >
                {roleLabel(role)}
              </button>
            ))}
          </div>
        </div>

        <Button
          type="button"
          disabled={isSubmitting || isAccepted}
          onClick={handlePromoteToMember}
          className="h-11 w-full rounded-xl bg-emerald-600 text-sm font-bold tracking-wide text-white transition-all hover:bg-emerald-500 active:scale-[0.98] disabled:bg-zinc-800 disabled:text-zinc-400 disabled:opacity-40"
        >
          {isSubmitting ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : isAccepted ? (
            <Check className="mr-2 size-4 text-emerald-300" />
          ) : null}
          {isAccepted ? "Already Onboarded as Lab Member" : `Accept & Onboard as ${roleLabel(selectedRole)}`}
        </Button>
      </div>
    </div>
  );
}
