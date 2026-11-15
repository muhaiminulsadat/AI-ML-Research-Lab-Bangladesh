"use client";

import { Badge } from "@/components/ui/badge";
import {
  DIVISION_LABELS,
  WEEKLY_HOURS_LABELS,
  ACADEMIC_LEVEL_LABELS,
} from "@/constants/recruitment";

interface ApplicantMetadataTableProps {
  application: any;
}

const EXPERIENCE_BADGES: Record<string, string> = {
  beginner: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  intermediate: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
  advanced: "border-purple-500/30 bg-purple-500/10 text-purple-300",
};

export default function ApplicantMetadataTable({
  application,
}: ApplicantMetadataTableProps) {
  const degreeLabel =
    ACADEMIC_LEVEL_LABELS[application.academicLevel] ||
    application.academicLevel;
  const divisionLabel =
    DIVISION_LABELS[application.division] || application.division;
  const hoursLabel =
    WEEKLY_HOURS_LABELS[application.weeklyHours] || application.weeklyHours;

  const expStyle =
    EXPERIENCE_BADGES[application.experienceLevel] ||
    "border-white/10 bg-white/[0.04] text-zinc-300";

  const rows = [
    { label: "Reference", value: application.referenceCode || "—" },
    { label: "University", value: application.institution, highlight: true },
    { label: "Department", value: application.department },
    { label: "Degree Level", value: degreeLabel },
    { label: "Academic Standing", value: application.academicYear || "—" },
    { label: "Graduation Session", value: application.expectedGraduation },
    ...(application.cgpa
      ? [
          {
            label: "CGPA",
            value: (
              <span className="inline-flex items-center rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                {application.cgpa}
              </span>
            ),
          },
        ]
      : []),
    ...(application.studentId
      ? [
          {
            label: "Student ID",
            value: (
              <span className="font-mono text-xs text-zinc-300">
                {application.studentId}
              </span>
            ),
          },
        ]
      : []),
    {
      label: "Division",
      value: (
        <span className="inline-flex items-center rounded border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-300">
          {divisionLabel}
        </span>
      ),
    },
    {
      label: "Experience Level",
      value: (
        <span
          className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium capitalize ${expStyle}`}
        >
          {application.experienceLevel}
        </span>
      ),
    },
    { label: "Commitment", value: hoursLabel },
  ];

  return (
    <div className="rounded-lg border border-white/[0.08] bg-[#0c0d16] overflow-hidden shadow-xs">
      <div className="px-4 py-2.5 bg-indigo-500/[0.05] border-b border-white/[0.06] flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
          Candidate Profile & Credentials
        </span>
      </div>

      <div className="divide-y divide-white/[0.04] px-4">
        {rows.map((row, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-1 py-3 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-2.5"
          >
            <span className="shrink-0 text-[11px] text-zinc-500 sm:text-xs sm:text-zinc-400">{row.label}</span>
            <div
              className={`${
                row.highlight
                  ? "text-white font-semibold"
                  : "text-zinc-200 font-medium"
              } text-sm leading-snug break-words sm:max-w-[65%] sm:truncate sm:text-right sm:text-xs`}
            >
              {row.value}
            </div>
          </div>
        ))}
      </div>

      {application.researchInterests && application.researchInterests.length > 0 && (
        <div className="p-4 bg-white/[0.01] border-t border-white/[0.06] space-y-2">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-indigo-300/80">
            Research & Technical Interests
          </span>
          <div className="flex flex-wrap gap-1.5">
            {application.researchInterests.map((interest: string) => (
              <Badge
                key={interest}
                variant="outline"
                className="border-indigo-500/25 bg-indigo-500/10 text-xs font-medium text-indigo-200 hover:border-indigo-500/40 hover:bg-indigo-500/15 transition-colors"
              >
                {interest}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
