import { Badge } from "@/components/ui/badge";

export default function RecruitmentAdminHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/[0.06]">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Member Recruitment
          </h1>
          <Badge
            variant="outline"
            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-[11px] font-semibold gap-1.5 py-0.5 px-2.5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Active Recruitment
          </Badge>
        </div>
        <p className="text-xs text-zinc-400">
          Review, shortlist, and onboard prospective lab members.
        </p>
      </div>
    </div>
  );
}
