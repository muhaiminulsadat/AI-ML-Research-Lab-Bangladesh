"use client";

import { useState } from "react";
import { SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { STATUS_LABELS, DIVISION_LABELS, RecruitmentStatus } from "@/constants/recruitment";
import { CalendarDays, ExternalLink, FileText, Hash, Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import ApplicantContactRow from "./ApplicantContactRow";

interface ApplicantIdentityHeaderProps {
  application: any;
}

const STATUS_VARIANTS: Record<RecruitmentStatus, { dot: string; className: string; label: string }> = {
  pending: { dot: "bg-amber-400 animate-pulse", className: "border-amber-500/30 bg-amber-500/10 text-amber-300", label: STATUS_LABELS.pending },
  under_review: { dot: "bg-sky-400 animate-pulse", className: "border-sky-500/30 bg-sky-500/10 text-sky-300", label: STATUS_LABELS.under_review },
  shortlisted: { dot: "bg-indigo-400", className: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300", label: STATUS_LABELS.shortlisted },
  accepted: { dot: "bg-emerald-400", className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300", label: STATUS_LABELS.accepted },
  rejected: { dot: "bg-rose-500", className: "border-rose-500/30 bg-rose-500/10 text-rose-300", label: STATUS_LABELS.rejected },
};

const DIVISION_STYLES: Record<string, string> = {
  administration: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  research: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  ict: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  law: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  executives: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

const LINK_CHIPS = [
  { key: "github", label: "GitHub", className: "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08]" },
  { key: "linkedin", label: "LinkedIn", className: "border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20" },
  { key: "portfolio", label: "Portfolio", className: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20" },
] as const;

export function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `88${digits}` : digits;
}

export default function ApplicantIdentityHeader({ application }: ApplicantIdentityHeaderProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast.success(`Copied ${label}`);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const statusConfig = STATUS_VARIANTS[application.status as RecruitmentStatus] || STATUS_VARIANTS.pending;
  const divisionStyle = DIVISION_STYLES[application.division] || "border-white/10 bg-white/[0.03] text-zinc-300";
  const initials = application.name
    ? application.name.trim().split(/\s+/).slice(0, 2).map((n: string) => n[0]).join("").toUpperCase()
    : "AP";
  const formattedDate = application.createdAt
    ? new Date(application.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : null;
  const links = LINK_CHIPS.filter((chip) => application[chip.key]);

  return (
    <div className="space-y-4 border-b border-white/[0.08] bg-[#0b0d15] px-4 pb-4 pt-5 sm:px-6">
      <SheetHeader className="space-y-4 p-0 pr-10 text-left">
        <div className="flex items-start gap-4">
          <div className={cn("flex size-14 shrink-0 items-center justify-center rounded-2xl border font-mono text-lg font-bold", divisionStyle)}>
            {initials}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", statusConfig.className)}>
              <span className={cn("size-1.5 rounded-full", statusConfig.dot)} />
              {statusConfig.label}
            </span>
            <SheetTitle className="text-balance text-xl font-bold leading-tight tracking-tight text-white">{application.name}</SheetTitle>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={cn("rounded-md border px-2 py-1 font-medium", divisionStyle)}>
            {DIVISION_LABELS[application.division] || application.division}
          </span>
          {application.referenceCode && (
            <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-zinc-300">
              <Hash aria-hidden className="size-3 text-zinc-500" />
              {application.referenceCode}
            </span>
          )}
          {formattedDate && (
            <span className="inline-flex items-center gap-1 px-1 text-zinc-500">
              <CalendarDays aria-hidden className="size-3.5" />
              Applied {formattedDate}
            </span>
          )}
        </div>

        <SheetDescription className="sr-only">Candidate application dossier for {application.name}</SheetDescription>
      </SheetHeader>

      <div className="space-y-2">
        <ApplicantContactRow
          icon={Mail}
          value={application.email}
          copyLabel="email"
          copied={copiedField === "email"}
          onCopy={() => copyToClipboard(application.email, "email")}
          actions={[{ href: `mailto:${application.email}`, label: "Send email", icon: Mail }]}
        />
        {application.phone && (
          <ApplicantContactRow
            icon={Phone}
            value={application.phone}
            copyLabel="phone"
            copied={copiedField === "phone"}
            onCopy={() => copyToClipboard(application.phone, "phone")}
            actions={[
              { href: `tel:${application.phone}`, label: "Call", icon: Phone },
              { href: `https://wa.me/${toWhatsAppNumber(application.phone)}`, label: "WhatsApp", icon: MessageCircle, external: true },
            ]}
          />
        )}
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        <Button
          variant="outline"
          size="sm"
          asChild
          className="h-9 shrink-0 gap-1.5 rounded-full border-emerald-500/30 bg-emerald-500/10 px-3.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-200 active:scale-[0.97]"
        >
          <a href={application.cvLink} target="_blank" rel="noopener noreferrer">
            <FileText className="size-3.5" />
            <span>Open Resume / CV</span>
          </a>
        </Button>
        {links.map((chip) => (
          <Button key={chip.key} variant="outline" size="sm" asChild className={cn("h-9 shrink-0 gap-1.5 rounded-full px-3.5 text-xs font-medium active:scale-[0.97]", chip.className)}>
            <a href={application[chip.key]} target="_blank" rel="noopener noreferrer">
              <span>{chip.label}</span>
              <ExternalLink className="size-3 opacity-70" />
            </a>
          </Button>
        ))}
      </div>
    </div>
  );
}
