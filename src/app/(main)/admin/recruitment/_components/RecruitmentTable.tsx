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
  pending: "bg-amber-500/10 text-amber-500 border-amber-500/30",
  under_review: "bg-indigo-500/10 text-indigo-500 border-indigo-500/30",
  shortlisted: "bg-blue-500/10 text-blue-500 border-blue-500/30",
  accepted: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
  rejected: "bg-rose-500/10 text-rose-500 border-rose-500/30",
};

export default function RecruitmentTable({
  applications,
  onSelectApplication,
}: RecruitmentTableProps) {
  if (applications.length === 0) {
    return (
      <div className="p-12 text-center border border-dashed border-border/60 rounded-xl bg-card/40 space-y-2">
        <p className="text-sm font-semibold">No applications found</p>
        <p className="text-xs text-muted-foreground">
          No applicants match the current filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
      <Table className="w-full">
        <TableHeader className="bg-muted/30">
          <TableRow>
            <TableHead className="font-semibold text-xs">Applicant</TableHead>
            <TableHead className="font-semibold text-xs">Institution</TableHead>
            <TableHead className="font-semibold text-xs">Division & Level</TableHead>
            <TableHead className="font-semibold text-xs">Status</TableHead>
            <TableHead className="font-semibold text-xs">Applied Date</TableHead>
            <TableHead className="text-right font-semibold text-xs">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((app) => (
            <TableRow key={app._id} className="hover:bg-muted/20 transition-colors">
              <TableCell className="py-3">
                <div className="font-semibold text-xs text-foreground">{app.name}</div>
                <div className="text-[11px] text-muted-foreground">{app.email}</div>
              </TableCell>
              <TableCell className="py-3">
                <div className="text-xs font-medium">{app.institution}</div>
                <div className="text-[11px] text-muted-foreground">{app.department}</div>
              </TableCell>
              <TableCell className="py-3">
                <div className="text-xs font-medium">
                  {DIVISION_LABELS[app.division] || app.division}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {ACADEMIC_LEVEL_LABELS[app.academicLevel] || app.academicLevel}
                </div>
              </TableCell>
              <TableCell className="py-3">
                <Badge
                  variant="outline"
                  className={`text-[10px] font-semibold ${
                    statusBadgeStyles[app.status] || ""
                  }`}
                >
                  {STATUS_LABELS[app.status] || app.status}
                </Badge>
              </TableCell>
              <TableCell className="py-3 text-[11px] text-muted-foreground">
                {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : "—"}
              </TableCell>
              <TableCell className="py-3 text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSelectApplication(app)}
                  className="h-8 gap-1 text-xs"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Review
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
