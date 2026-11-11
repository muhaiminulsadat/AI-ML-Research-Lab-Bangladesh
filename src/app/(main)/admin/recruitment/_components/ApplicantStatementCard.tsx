"use client";

interface ApplicantStatementCardProps {
  application: any;
}

export default function ApplicantStatementCard({
  application,
}: ApplicantStatementCardProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-indigo-500/20 bg-[#0c0d16] overflow-hidden shadow-xs">
        <div className="px-4 py-2.5 bg-gradient-to-r from-indigo-500/[0.08] to-transparent border-b border-indigo-500/15">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
            Statement of Purpose
          </span>
        </div>
        <div className="p-4 text-xs leading-relaxed text-zinc-200 font-normal whitespace-pre-wrap selection:bg-indigo-500/30">
          {application.statementOfPurpose}
        </div>
      </div>

      {application.priorExperience && (
        <div className="rounded-lg border border-sky-500/20 bg-[#0c0d16] overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 bg-gradient-to-r from-sky-500/[0.08] to-transparent border-b border-sky-500/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              Prior Research & Projects
            </span>
          </div>
          <div className="p-4 text-xs leading-relaxed text-zinc-200 font-normal whitespace-pre-wrap selection:bg-sky-500/30">
            {application.priorExperience}
          </div>
        </div>
      )}
    </div>
  );
}
