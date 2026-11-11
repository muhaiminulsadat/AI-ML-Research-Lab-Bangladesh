"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Check } from "lucide-react";
import {
  adminUpdateApplicationStatus,
  adminAcceptAndCreateMember,
} from "@/actions/recruitment.action";
import { RecruitmentStatus } from "@/constants/recruitment";
import toast from "react-hot-toast";

interface ApplicantReviewActionsProps {
  application: any;
  onUpdated: () => void;
}

type OnboardingRole = "member" | "advisor" | "core_panel";

export default function ApplicantReviewActions({
  application,
  onUpdated,
}: ApplicantReviewActionsProps) {
  const [notes, setNotes] = useState(application.reviewerNotes || "");
  const [selectedRole, setSelectedRole] = useState<OnboardingRole>("member");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    <div className="space-y-3.5">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label
            htmlFor="reviewer-notes"
            className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300"
          >
            Reviewer Notes
          </Label>
          <span className="text-[10px] text-zinc-500 font-medium">Internal only</span>
        </div>
        <Textarea
          id="reviewer-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Evaluation notes, interview assessment, or rationale..."
          className="resize-none text-xs bg-[#090a10] border-white/10 text-zinc-100 placeholder:text-zinc-600 focus-visible:border-indigo-500 focus-visible:ring-1 focus-visible:ring-indigo-500/30"
        />
      </div>

      <div className="space-y-2 pt-2 border-t border-white/[0.08]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
            Triage Decision
          </span>
          {application.status && (
            <span className="text-[11px] text-zinc-400 capitalize">
              Current: <strong className="text-zinc-200">{application.status.replace("_", " ")}</strong>
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={() => handleStatusChange("shortlisted")}
            className="h-8 text-xs font-semibold border-indigo-500/30 bg-indigo-500/10 text-indigo-300 hover:border-indigo-500/50 hover:bg-indigo-500/20 hover:text-indigo-200 transition-all active:scale-[0.97]"
          >
            Shortlist
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={() => handleStatusChange("under_review")}
            className="h-8 text-xs font-semibold border-sky-500/30 bg-sky-500/10 text-sky-300 hover:border-sky-500/50 hover:bg-sky-500/20 hover:text-sky-200 transition-all active:scale-[0.97]"
          >
            Review
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting}
            onClick={() => handleStatusChange("rejected")}
            className="h-8 text-xs font-semibold border-rose-500/30 bg-rose-500/10 text-rose-300 hover:border-rose-500/50 hover:bg-rose-500/20 hover:text-rose-200 transition-all active:scale-[0.97]"
          >
            Reject
          </Button>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-white/[0.08]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
            Onboard Role
          </span>
          <div className="flex rounded-md border border-white/10 bg-[#090a10] p-0.5">
            {(["member", "core_panel", "advisor"] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                className={`rounded px-2.5 py-0.5 text-xs font-semibold transition-all active:scale-[0.97] ${
                  selectedRole === role
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {role === "core_panel" ? "Core Panel" : role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <Button
          type="button"
          disabled={isSubmitting || isAccepted}
          onClick={handlePromoteToMember}
          className="w-full h-9 text-xs font-bold tracking-wide bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-all active:scale-[0.98] disabled:opacity-40 disabled:bg-zinc-800 disabled:text-zinc-400 disabled:shadow-none"
        >
          {isSubmitting ? (
            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
          ) : isAccepted ? (
            <Check className="mr-2 h-3.5 w-3.5 text-emerald-300" />
          ) : null}
          {isAccepted
            ? "Already Onboarded as Lab Member"
            : `Accept & Onboard as ${selectedRole === "core_panel" ? "Core Panel" : selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`}
        </Button>
      </div>
    </div>
  );
}
