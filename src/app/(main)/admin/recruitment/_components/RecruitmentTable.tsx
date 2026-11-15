"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import {
  DIVISION_LABELS,
  STATUS_LABELS,
  ACADEMIC_LEVEL_LABELS,
} from "@/constants/recruitment";

interface RecruitmentTableProps {
  applications: any[];
  onSelectApplication: (app: any) => void;
}

const statusBadgeStyles: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  under_review: "bg-sky-500/10 text-sky-300 border-sky-500/30",
  shortlisted: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30",
  accepted: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  rejected: "bg-rose-500/10 text-rose-300 border-rose-500/30",
};

export default function RecruitmentTable({
  applications,
  onSelectApplication,
}: RecruitmentTableProps) {
  if (applications.length === 0) {
    return (
      <div className="p-12 text-center border border-dashed border-white/10 rounded-xl bg-[#0c0d15]/50 space-y-2">
        <p className="text-sm font-semibold text-zinc-200">No applications found</p>
        <p className="text-xs text-zinc-500">
          No applicants match the current search or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0c0d15] overflow-hidden shadow-xs">
      <Table className="w-full">
        <TableHeader className="bg-white/[0.02] border-b border-white/[0.06]">
          <TableRow className="border-b border-white/[0.06] hover:bg-transparent">
            <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-zinc-400 py-3">
              Applicant
            </TableHead>
            <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-zinc-400 py-3">
              Institution
            </TableHead>
            <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-zinc-400 py-3">
              Division & Level
            </TableHead>
            <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-zinc-400 py-3">
              Status
            </TableHead>
            <TableHead className="font-semibold text-[11px] uppercase tracking-wider text-zinc-400 py-3">
              Applied Date
            </TableHead>
            <TableHead className="text-right font-semibold text-[11px] uppercase tracking-wider text-zinc-400 py-3">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((app) => (
            <TableRow
              key={app._id}
              className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors last:border-0"
            >
              <TableCell className="py-3.5">
                <div className="font-semibold text-xs text-zinc-100">{app.name}</div>
                <div className="text-[11px] text-zinc-400">{app.email}</div>
                {app.referenceCode && <div className="font-mono text-[10px] text-zinc-500">{app.referenceCode}</div>}
              </TableCell>
              <TableCell className="py-3.5">
                <div className="text-xs font-medium text-zinc-200">{app.institution}</div>
                <div className="text-[11px] text-zinc-500">{app.department}</div>
              </TableCell>
              <TableCell className="py-3.5">
                <div className="text-xs font-medium text-zinc-200">
                  {DIVISION_LABELS[app.division] || app.division}
                </div>
                <div className="text-[11px] text-zinc-500">
                  {ACADEMIC_LEVEL_LABELS[app.academicLevel] || app.academicLevel}
                </div>
              </TableCell>
              <TableCell className="py-3.5">
                <Badge
                  variant="outline"
                  className={`text-[10px] font-semibold ${
                    statusBadgeStyles[app.status] || ""
                  }`}
                >
                  {STATUS_LABELS[app.status] || app.status}
                </Badge>
              </TableCell>
              <TableCell className="py-3.5 text-xs text-zinc-400">
                {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "—"}
              </TableCell>
              <TableCell className="py-3.5 text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectApplication(app)}
                  className="h-7 px-2.5 gap-1.5 text-xs font-medium border-white/10 bg-white/[0.03] text-zinc-200 hover:border-white/25 hover:bg-white/[0.08] hover:text-white transition-all active:scale-[0.97]"
                >
                  <Eye className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Review</span>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
