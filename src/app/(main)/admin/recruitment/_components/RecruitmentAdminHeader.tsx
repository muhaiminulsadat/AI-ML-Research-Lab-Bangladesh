import { Badge } from "@/components/ui/badge";
import { UserCheck } from "lucide-react";

export default function RecruitmentAdminHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Member Recruitment
          </h1>
          <Badge variant="outline" className="border-primary/40 text-primary">
            <UserCheck className="w-3 h-3 mr-1" />
            Active Intake
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Review, shortlist, and onboard prospective lab members.
        </p>
      </div>
    </div>
  );
}
