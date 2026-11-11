"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  STATUS_LABELS,
  DIVISION_LABELS,
  RecruitmentStatus,
} from "@/constants/recruitment";
import { Copy, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

interface ApplicantIdentityHeaderProps {
  application: any;
}

const STATUS_VARIANTS: Record<
  RecruitmentStatus,
  { dot: string; className: string; label: string }
> = {
  pending: {
    dot: "bg-amber-400 animate-pulse",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    label: STATUS_LABELS.pending,
  },
  under_review: {
    dot: "bg-sky-400 animate-pulse",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    label: STATUS_LABELS.under_review,
  },
  shortlisted: {
    dot: "bg-indigo-400",
    className: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
    label: STATUS_LABELS.shortlisted,
  },
  accepted: {
    dot: "bg-emerald-400",
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    label: STATUS_LABELS.accepted,
  },
  rejected: {
    dot: "bg-rose-500",
    className: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    label: STATUS_LABELS.rejected,
  },
};

const DIVISION_STYLES: Record<string, string> = {
  research: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  ict_engineering: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  operations_admin: "border-amber-500/30 bg-amber-500/10 text-amber-300",
};

export default function ApplicantIdentityHeader({
  application,
}: ApplicantIdentityHeaderProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast.success(`Copied ${label}`);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const statusConfig =
    STATUS_VARIANTS[application.status as RecruitmentStatus] ||
    STATUS_VARIANTS.pending;

  const divisionStyle =
    DIVISION_STYLES[application.division] ||
    "border-white/10 bg-white/[0.03] text-zinc-300";

  const initials = application.name
    ? application.name
        .split(" ")
        .slice(0, 2)
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
    : "AP";

  const formattedDate = application.createdAt
    ? new Date(application.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="border-b border-white/[0.08] bg-[#0b0d15] px-6 py-5 pr-14 space-y-4">
      <SheetHeader className="p-0 space-y-3 text-left">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-indigo-500/30 bg-gradient-to-br from-indigo-500/20 via-sky-500/10 to-transparent font-mono text-sm font-bold text-indigo-200 shadow-sm">
              {initials}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <SheetTitle className="text-lg font-bold tracking-tight text-white">
                  {application.name}
                </SheetTitle>
                <Badge
                  variant="outline"
                  className={`text-[11px] font-medium border ${divisionStyle}`}
                >
                  {DIVISION_LABELS[application.division] || application.division}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-400">
                <button
                  type="button"
                  onClick={() => copyToClipboard(application.email, "email")}
                  className="group inline-flex items-center gap-1 hover:text-sky-300 transition-colors"
                >
                  <span>{application.email}</span>
                  {copiedField === "email" ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-0 group-hover:opacity-100 text-sky-400 transition-opacity" />
                  )}
                </button>

                {application.phone && (
                  <>
                    <span className="text-zinc-600">·</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(application.phone, "phone")}
                      className="group inline-flex items-center gap-1 hover:text-sky-300 transition-colors"
                    >
                      <span>{application.phone}</span>
                      {copiedField === "phone" ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 opacity-0 group-hover:opacity-100 text-sky-400 transition-opacity" />
                      )}
                    </button>
                  </>
                )}

                {formattedDate && (
                  <>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-500">Applied {formattedDate}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold shrink-0 ${statusConfig.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
            {statusConfig.label}
          </span>
        </div>

        <SheetDescription className="sr-only">
          Candidate application dossier for {application.name}
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          variant="outline"
          size="sm"
          asChild
          className="h-7 gap-1.5 rounded-md border-emerald-500/30 bg-emerald-500/10 px-2.5 text-xs font-semibold text-emerald-300 hover:border-emerald-500/50 hover:bg-emerald-500/20 hover:text-emerald-200 transition-all active:scale-[0.97]"
        >
          <a
            href={application.cvLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Open Resume / CV</span>
            <ExternalLink className="h-3 w-3 text-emerald-400 opacity-80" />
          </a>
        </Button>

        {application.github && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="h-7 gap-1.5 rounded-md border-white/10 bg-white/[0.03] px-2.5 text-xs text-zinc-300 hover:border-white/25 hover:bg-white/[0.08] hover:text-white transition-all active:scale-[0.97]"
          >
            <a
              href={application.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3 text-zinc-500" />
            </a>
          </Button>
        )}

        {application.linkedin && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="h-7 gap-1.5 rounded-md border-sky-500/30 bg-sky-500/10 px-2.5 text-xs font-medium text-sky-300 hover:border-sky-500/50 hover:bg-sky-500/20 transition-all active:scale-[0.97]"
          >
            <a
              href={application.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>LinkedIn</span>
              <ExternalLink className="h-3 w-3 text-sky-400 opacity-80" />
            </a>
          </Button>
        )}

        {application.portfolio && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="h-7 gap-1.5 rounded-md border-indigo-500/30 bg-indigo-500/10 px-2.5 text-xs font-medium text-indigo-300 hover:border-indigo-500/50 hover:bg-indigo-500/20 transition-all active:scale-[0.97]"
          >
            <a
              href={application.portfolio}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Portfolio</span>
              <ExternalLink className="h-3 w-3 text-indigo-400 opacity-80" />
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
